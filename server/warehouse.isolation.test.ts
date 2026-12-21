import { describe, expect, it, vi } from "vitest";

// المستخدم مسند إلى المستودع 1 فقط، والمذكرة رقم 99 في المستودع 2.
vi.mock("./db", async importOriginal => {
  const actual = await importOriginal<typeof import("./db")>();
  return {
    ...actual,
    listUserWarehouses: vi.fn(async () => [
      { id: 1, code: "A", name: "مستودع أ", isActive: true },
    ]),
    getMemoDetails: vi.fn(async () => ({
      id: 99,
      warehouseId: 2,
      memoNumber: "1",
      type: "inbound",
      status: "draft",
      items: [],
    })),
    listMemos: vi.fn(async () => [
      { id: 10, warehouseId: 1, memoNumber: "1" },
      { id: 99, warehouseId: 2, memoNumber: "2" },
    ]),
    listWarehouses: vi.fn(async () => [
      { id: 1, code: "A", name: "مستودع أ", isActive: true },
      { id: 2, code: "B", name: "مستودع ب", isActive: true },
    ]),
  };
});

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(
  role: AuthenticatedUser["role"],
  ip = "127.0.0.1"
): TrpcContext {
  return {
    user: {
      id: 7,
      openId: "isolation-test-user",
      email: "isolation@example.test",
      username: null,
      name: "اختبار عزل المستودعات",
      loginMethod: "test",
      role,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
      ip,
      socket: { remoteAddress: ip },
    } as unknown as TrpcContext["req"],
    res: { clearCookie: () => undefined } as unknown as TrpcContext["res"],
  };
}

const memoInput = {
  type: "inbound" as const,
  classification: "purchase" as const,
  memoNumber: "1",
  warehouseId: 2,
  folderNumber: "1",
  referenceNumber: "1",
  memoDate: new Date(),
  items: [{ materialId: 1, quantity: 1 }],
};

describe("warehouse isolation (A vs B)", () => {
  it("blocks memo details from an unassigned warehouse", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    await expect(keeper.memos.details({ id: 99 })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("blocks creating a memo on an unassigned warehouse", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    await expect(keeper.memos.create(memoInput)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("blocks deleting a memo from an unassigned warehouse", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    await expect(keeper.memos.delete({ id: 99 })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("filters memo lists to assigned warehouses only", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    const rows = await keeper.memos.list({ type: "inbound" });
    expect(rows.map(row => row.warehouseId)).toEqual([1]);
  });

  it("filters the warehouse list to assigned warehouses only", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    const rows = await keeper.entities.listWarehouses({});
    expect(rows.map(row => row.id)).toEqual([1]);
  });

  it("blocks material balances for an unassigned warehouse", async () => {
    const keeper = appRouter.createCaller(createContext("warehouse_keeper"));
    await expect(
      keeper.statistics.materialWarehouseBalance({
        materialId: 1,
        warehouseId: 2,
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      keeper.materials.list({ warehouseId: 2 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks reviewer and read-only user from creating memos", async () => {
    const reviewer = appRouter.createCaller(createContext("reviewer"));
    const user = appRouter.createCaller(createContext("user"));
    await expect(
      reviewer.memos.create({ ...memoInput, warehouseId: 1 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      user.memos.create({ ...memoInput, warehouseId: 1 })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("blocks non-admin roles from editing material definitions", async () => {
    for (const role of ["warehouse_keeper", "data_entry", "reviewer"] as const) {
      const caller = appRouter.createCaller(createContext(role));
      await expect(
        caller.materials.update({
          id: 1,
          code: "M-1",
          name: "مادة",
          unit: "قطعة",
          minimumStock: 0,
        })
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
  });

  it("blocks dev preview endpoints from non-loopback addresses", async () => {
    const remote = appRouter.createCaller(
      createContext("admin", "192.168.1.50")
    );
    await expect(remote.memos.previewList({ type: "inbound" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});
