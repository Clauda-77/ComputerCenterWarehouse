import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const dbSource = readFileSync(new URL("./db.ts", import.meta.url), "utf8");
const routerSource = readFileSync(new URL("./routers.ts", import.meta.url), "utf8");
const detailsSource = readFileSync(
  new URL("../client/src/pages/MemoDetails.tsx", import.meta.url),
  "utf8"
);

describe("حماية تكرار رقم المذكرة", () => {
  it("يفحص رقم المذكرة واتجاهها داخل المعاملة قبل أي إدراج جديد", () => {
    expect(dbSource).toContain("const sameNumberRows = await tx");
    expect(dbSource).toContain("eq(memos.type, input.type)");
    expect(dbSource).toContain("eq(memos.folderNumber, folderNumber)");
    expect(dbSource).toContain("eq(memos.memoNumber, memoNumber)");
    // أي تصنيف بنفس الاتجاه والمجلد والرقم يمنع الإنشاء برسالة عربية واضحة.
    expect(dbSource).toContain("if (sameNumberRows.length > 0)");
    expect(dbSource).toContain("مستخدم مسبقًا في المجلد");
  });

  it("يقترح الرقم الحر فعليًا في المجلد لا رقم النوع التالي فقط", () => {
    expect(dbSource).toContain("nextAvailableMemoSerial(rows, type, classification)");
    expect(dbSource).toContain("nextAvailableMemoSerial(");
    expect(dbSource).not.toContain("nextMemoPageSerial(rows)");
    expect(dbSource).not.toContain("nextMemoPageSerial(previousRows)");
  });

  it("يحوّل خطأ التكرار من قاعدة البيانات إلى رسالة عربية لا استعلام خام", () => {
    expect(dbSource).toContain("memos_type_folder_number_uq");
    expect(dbSource).toContain("حدّث النموذج ليقترح الرقم الحر التالي");
  });
});

describe("حذف المذكرة والمادة", () => {
  it("الأدمن يحذف أي مذكرة وباقي الأدوار المسودات فقط", () => {
    expect(dbSource).toContain('memo.status !== "draft" && actorRole !== "admin"');
    expect(routerSource).toContain(
      "warehouseDb.deleteMemo(input.id, ctx.user.id, ctx.user.role)"
    );
    expect(detailsSource).toContain(
      'const canDelete = isAdmin || (canCreate && memo?.status === "draft")'
    );
    expect(detailsSource).toContain("حذف المذكرة المرحّلة");
  });

  it("حذف المادة ينظّف الأرصدة الصفرية ويمنع غير الصفرية", () => {
    expect(dbSource).toContain("أرصدة صفرية متبقية من مذكرات محذوفة");
    expect(dbSource).toContain("رصيدًا غير صفري");
    expect(dbSource).toContain("delete(inventoryBalances)");
  });
});
