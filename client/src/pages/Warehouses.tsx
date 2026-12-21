import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import {
  Building2,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  UsersRound,
  Warehouse,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { toast } from "sonner";

const kindLabel = {
  central: "مستودع مركزي",
  branch: "مستودع فرعي",
  storage: "موقع تخزين",
} as const;
const partyLabel = {
  supplier: "مورّد",
  recipient: "مستلم",
  both: "مورد ومستلم",
  internal: "داخلي",
} as const;
// type WarehouseForm = { code: string; name: string; kind: "central" | "branch" | "storage"; notes: string };
type WarehouseForm = {
  code: string;
  name: string;
  kind: "central" | "branch" | "storage" | null;
  notes: string;
};
type PartyForm = {
  legacyNumber: string;
  name: string;
  type: "supplier" | "recipient" | "both" | "internal";
  phone: string;
  address: string;
};
type WarehouseRow = WarehouseForm & { id: number; isActive: boolean };
type PartyRow = Omit<PartyForm, "legacyNumber"> & {
  id: number;
  legacyNumber: string | null;
  isActive: boolean;
};
// const emptyWarehouse: WarehouseForm = { code: "", name: "", kind: "branch", notes: "" };

const emptyWarehouse: WarehouseForm = {
  code: "",
  name: "",
  kind: null,
  notes: "",
};
const emptyParty: PartyForm = {
  legacyNumber: "",
  name: "",
  type: "both",
  phone: "",
  address: "",
};

export default function WarehousesPage() {
  const { isAuthenticated, user } = useAuth();
  const isDevelopment = import.meta.env.DEV;
  const [warehouseSearch, setWarehouseSearch] = useState("");
  const [partySearch, setPartySearch] = useState("");
  const [warehouseOpen, setWarehouseOpen] = useState(false);
  const [partyOpen, setPartyOpen] = useState(false);
  const [warehouseForm, setWarehouseForm] =
    useState<WarehouseForm>(emptyWarehouse);
  const [partyForm, setPartyForm] = useState<PartyForm>(emptyParty);
  const [editingWarehouseId, setEditingWarehouseId] = useState<number | null>(
    null
  );
  const [editingPartyId, setEditingPartyId] = useState<number | null>(null);
  const canManageWarehouse =
    isDevelopment || (isAuthenticated && user?.role === "admin");
  const canManageParty =
    isDevelopment ||
    (isAuthenticated &&
      ["data_entry", "warehouse_keeper", "admin"].includes(
        user?.role ?? "user"
      ));
  const canDeactivate = isDevelopment || user?.role === "admin";
  const canDeleteWarehouse = isAuthenticated && user?.role === "admin";
  const utils = trpc.useUtils();
  // const queryInput = { limit: 200 };
  // const queryInput = { limit: 5 };
  // const warehouseLive = trpc.entities.listWarehouses.useQuery(
  //   { ...queryInput, search: warehouseSearch },
  //   { enabled: isAuthenticated && !isDevelopment }
  // );
  // const warehousePreview = trpc.entities.previewListWarehouses.useQuery(
  //   { ...queryInput, search: warehouseSearch },
  //   { enabled: isDevelopment }
  // );
  // const partyLive = trpc.entities.listParties.useQuery(
  //   { ...queryInput, search: partySearch },
  //   { enabled: isAuthenticated && !isDevelopment }
  // );
  // const partyPreview = trpc.entities.previewListParties.useQuery(
  //   { ...queryInput, search: partySearch },
  //   { enabled: isDevelopment }
  // );
  // const warehouses = ((isDevelopment ? warehousePreview : warehouseLive).data ??
  //   []) as WarehouseRow[];
  // const parties = ((isDevelopment ? partyPreview : partyLive).data ??
  //   []) as PartyRow[];
const warehouseQueryInput = { limit: 5 };
const partyQueryInput = { limit: 5000 };

const warehouseLive = trpc.entities.listWarehouses.useQuery(
  { ...warehouseQueryInput, search: warehouseSearch },
  { enabled: isAuthenticated }
);

const warehousePreview = trpc.entities.previewListWarehouses.useQuery(
  { ...warehouseQueryInput, search: warehouseSearch },
  { enabled: isDevelopment && !isAuthenticated }
);

const partyLive = trpc.entities.listParties.useQuery(
  { ...partyQueryInput, search: partySearch },
  { enabled: isAuthenticated }
);

const partyPreview = trpc.entities.previewListParties.useQuery(
  { ...partyQueryInput, search: partySearch },
  { enabled: isDevelopment && !isAuthenticated }
);

const warehouses = (
  (isAuthenticated ? warehouseLive : warehousePreview).data ?? []
) as WarehouseRow[];

const parties = (
  (isAuthenticated ? partyLive : partyPreview).data ?? []
) as PartyRow[];
  const partyGroups = [
    { type: "both" as const, title: "مورد ومستلم" },
    { type: "supplier" as const, title: "الموردون فقط" },
    { type: "recipient" as const, title: "المستلمون فقط" },
  ].map(group => ({
    ...group,
    rows: parties.filter(party => party.type === group.type).slice(0, 4),
  }));
  const partyGroupColors = {
    both: {
      section: "border-sky-200 bg-sky-50/40",
      heading: "bg-sky-100 text-sky-900",
    },
    supplier: {
      section: "border-emerald-200 bg-emerald-50/40",
      heading: "bg-emerald-100 text-emerald-900",
    },
    recipient: {
      section: "border-amber-200 bg-amber-50/40",
      heading: "bg-amber-100 text-amber-900",
    },
  } as const;
  const loading =
    (isDevelopment ? warehousePreview : warehouseLive).isLoading ||
    (isDevelopment ? partyPreview : partyLive).isLoading;

  const refresh = async () => {
    await Promise.all([
      utils.entities.overview.invalidate(),
      utils.entities.listWarehouses.invalidate(),
      utils.entities.previewListWarehouses.invalidate(),
      utils.entities.listParties.invalidate(),
      utils.entities.previewListParties.invalidate(),
    ]);
  };
  const createWarehouse = trpc.entities.createWarehouse.useMutation({
    onSuccess: async () => {
      await refresh();
      setWarehouseOpen(false);
      setWarehouseForm(emptyWarehouse);
      toast.success("تمت إضافة المستودع.");
    },
    onError: error => toast.error(error.message || "تعذر حفظ المستودع."),
  });
  const updateWarehouse = trpc.entities.updateWarehouse.useMutation({
    onSuccess: async () => {
      await refresh();
      setWarehouseOpen(false);
      setEditingWarehouseId(null);
      setWarehouseForm(emptyWarehouse);
      toast.success("تم تحديث المستودع.");
    },
    onError: error => toast.error(error.message || "تعذر تحديث المستودع."),
  });
  const deleteWarehouse = trpc.entities.deleteWarehouse.useMutation({
    onSuccess: async () => {
      await refresh();
      toast.success("تم حذف المستودع نهائيًا.");
    },
    onError: error =>
      toast.error(error.message || "تعذر حذف المستودع نهائيًا."),
  });
  const createParty = trpc.entities.createParty.useMutation({
    onSuccess: async () => {
      await refresh();
      setPartyOpen(false);
      setPartyForm(emptyParty);
      toast.success("تمت إضافة الجهة.");
    },
    onError: error => toast.error(error.message || "تعذر حفظ الجهة."),
  });
  const updateParty = trpc.entities.updateParty.useMutation({
    onSuccess: async () => {
      await refresh();
      setPartyOpen(false);
      setEditingPartyId(null);
      setPartyForm(emptyParty);
      toast.success("تم تحديث الجهة.");
    },
    onError: error => toast.error(error.message || "تعذر تحديث الجهة."),
  });
  const deactivateParty = trpc.entities.deactivateParty.useMutation({
    onSuccess: async () => {
      await refresh();
      toast.success("تم تعطيل الجهة من دون حذف سجلاتها.");
    },
    onError: error => toast.error(error.message || "تعذر تعطيل الجهة."),
  });

  const submitWarehouse = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingWarehouseId)
      updateWarehouse.mutate({ id: editingWarehouseId, ...warehouseForm });
    else createWarehouse.mutate(warehouseForm);
  };
  const submitParty = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (editingPartyId)
      updateParty.mutate({ id: editingPartyId, ...partyForm });
    else createParty.mutate(partyForm);
  };
  const editWarehouse = (row: WarehouseRow) => {
    setEditingWarehouseId(row.id);
    setWarehouseForm({
      code: row.code,
      name: row.name,
      kind: row.kind,
      notes: row.notes || "",
    });
    setWarehouseOpen(true);
  };
  const editParty = (row: PartyRow) => {
    setEditingPartyId(row.id);
    setPartyForm({
      legacyNumber: row.legacyNumber || "",
      name: row.name,
      type: row.type,
      phone: row.phone || "",
      address: row.address || "",
    });
    setPartyOpen(true);
  };
  const closeWarehouse = (open: boolean) => {
    setWarehouseOpen(open);
    if (!open) {
      setEditingWarehouseId(null);
      setWarehouseForm(emptyWarehouse);
    }
  };
  const closeParty = (open: boolean) => {
    setPartyOpen(open);
    if (!open) {
      setEditingPartyId(null);
      setPartyForm(emptyParty);
    }
  };

  return (
    <div className="mx-auto max-w-[1480px] space-y-6" dir="rtl">
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#17698a]">
            الهيكل التشغيلي
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            المستودعات والجهات
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            إدارة المستودعات المركزية والفرعية والجهات الموردة والمستلمة؛
            التعطيل يحفظ السجل التاريخي ولا يحذفه.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canManageParty && (
            <Dialog open={partyOpen} onOpenChange={closeParty}>
              <DialogTrigger asChild>
                <Button variant="outline" className="rounded-xl">
                  <UsersRound className="ml-2 h-4 w-4" />
                  جهة جديدة / مورد جديد
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-right">
                    {editingPartyId ? "تعديل جهة" : "إضافة جهة"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={submitParty} className="grid gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="party-legacy-number">رقم المورد</Label>
                      <Input
                        id="party-legacy-number"
                        value={partyForm.legacyNumber}
                        onChange={event =>
                          setPartyForm(current => ({
                            ...current,
                            legacyNumber: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="party-name">اسم الجهة</Label>
                      <Input
                        id="party-name"
                        required
                        value={partyForm.name}
                        onChange={event =>
                          setPartyForm(current => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="party-type">نوع الجهة</Label>
                    <select
                      id="party-type"
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={partyForm.type}
                      onChange={event =>
                        setPartyForm(current => ({
                          ...current,
                          type: event.target.value as PartyForm["type"],
                        }))
                      }
                    >
                      <option value="both">مورد ومستلم</option>
                      <option value="supplier">مورّد</option>
                      <option value="recipient">مستلم</option>
                      <option value="internal">داخلية</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="party-phone">الهاتف</Label>
                    <Input
                      id="party-phone"
                      value={partyForm.phone}
                      onChange={event =>
                        setPartyForm(current => ({
                          ...current,
                          phone: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="party-address">العنوان</Label>
                    <Input
                      id="party-address"
                      value={partyForm.address}
                      onChange={event =>
                        setPartyForm(current => ({
                          ...current,
                          address: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <Button
                    disabled={createParty.isPending || updateParty.isPending}
                    className="bg-[#17698a] hover:bg-[#125875]"
                  >
                    {createParty.isPending || updateParty.isPending
                      ? "جار الحفظ…"
                      : editingPartyId
                        ? "حفظ التعديلات"
                        : "حفظ الجهة"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
          {canManageWarehouse && (
            <Dialog open={warehouseOpen} onOpenChange={closeWarehouse}>
              <DialogTrigger asChild>
                <Button className="rounded-xl bg-[#17698a] hover:bg-[#125875]">
                  <Plus className="ml-2 h-4 w-4" />
                  مستودع جديد
                </Button>
              </DialogTrigger>
              <DialogContent dir="rtl" className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-right">
                    {editingWarehouseId ? "تعديل مستودع" : "إضافة مستودع"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={submitWarehouse} className="grid gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <Label htmlFor="warehouse-code">الرمز</Label>
                      <Input
                        id="warehouse-code"
                        required
                        value={warehouseForm.code}
                        onChange={event =>
                          setWarehouseForm(current => ({
                            ...current,
                            code: event.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="warehouse-name">الاسم</Label>
                      <Input
                        id="warehouse-name"
                        required
                        value={warehouseForm.name}
                        onChange={event =>
                          setWarehouseForm(current => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="warehouse-kind">النوع</Label>
                    {/* <select id="warehouse-kind" className="h-10 rounded-md border border-input bg-background px-3 text-sm" 
          value={warehouseForm.kind} 
          onChange={event => setWarehouseForm(current => ({ ...current, kind: event.target.value as WarehouseForm["kind"] }))}>
            <option value="central">مركزي</option><option value="branch">فرعي</option><option value="storage">موقع تخزين</option>
            </select> */}
                    <select
                      id="warehouse-kind"
                      className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                      value={warehouseForm.kind ?? ""}
                      onChange={event =>
                        setWarehouseForm(current => ({
                          ...current,
                          kind: event.target.value
                            ? (event.target.value as Exclude<
                                WarehouseForm["kind"],
                                null
                              >)
                            : null,
                        }))
                      }
                    >
                      <option value="">بدون نوع</option>
                      <option value="central">مركزي</option>
                      <option value="branch">فرعي</option>
                      <option value="storage">موقع تخزين</option>
                    </select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="warehouse-notes">ملاحظات</Label>
                    <Input
                      id="warehouse-notes"
                      value={warehouseForm.notes}
                      onChange={event =>
                        setWarehouseForm(current => ({
                          ...current,
                          notes: event.target.value,
                        }))
                      }
                    />
                  </div>
                  <Button
                    disabled={
                      createWarehouse.isPending || updateWarehouse.isPending
                    }
                    className="bg-[#17698a] hover:bg-[#125875]"
                  >
                    {createWarehouse.isPending || updateWarehouse.isPending
                      ? "جار الحفظ…"
                      : editingWarehouseId
                        ? "حفظ التعديلات"
                        : "حفظ المستودع"}
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </section>
 
      <Card className="soft-shadow overflow-hidden border-white/75 bg-white/85">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-extrabold">دليل المستودعات</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                يمكن لأمين المستودع التعديل؛ الحذف النهائي للمدير فقط وللمستودع
                غير المرتبط بسجل تشغيل.
              </p>
            </div>
            <div className="relative w-full md:max-w-sm">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={warehouseSearch}
                onChange={event => setWarehouseSearch(event.target.value)}
                className="h-10 pr-9"
                placeholder="ابحث بالرمز أو الاسم"
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-right">
              <thead className="bg-slate-50/80 text-xs text-muted-foreground">
                <tr>
                  {/* <th className="px-4 py-3">الرمز</th> */}
                  <th className="px-4 py-3">الاسم</th>
                  <th className="px-4 py-3">النوع</th>
                  <th className="px-4 py-3">ملاحظات</th>
                  <th className="px-4 py-3">الحالة</th>
                  {canManageWarehouse && <th className="px-4 py-3">إجراء</th>}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td
                      colSpan={canManageWarehouse ? 6 : 5}
                      className="p-10 text-center text-sm text-muted-foreground"
                    >
                      جار تحميل المستودعات والجهات…
                    </td>
                  </tr>
                )}
                {!loading && warehouses.length === 0 && (
                  <tr>
                    <td
                      colSpan={canManageWarehouse ? 6 : 5}
                      className="p-10 text-center text-sm text-muted-foreground"
                    >
                      لا توجد مستودعات مطابقة.
                    </td>
                  </tr>
                )}
                {warehouses.map(row => (
                  <tr
                    key={row.id}
                    className="border-t border-slate-100 text-sm"
                  >
                    {/* <td className="px-4 py-4 font-mono text-muted-foreground">{row.code}</td> */}
                    <td className="px-4 py-4 font-bold">{row.name}</td>
                    <td className="px-4 py-4">
                      {/* <Badge variant="secondary">{kindLabel[row.kind]}</Badge>
                       */}
                      <Badge variant="secondary">
                        {row.kind ? kindLabel[row.kind] : "—"}
                      </Badge>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {row.notes || "—"}
                    </td>
                    <td className="px-4 py-4">
                      <Badge
                        className={
                          row.isActive
                            ? "border-0 bg-[#e8f2e8] text-[#39744b] hover:bg-[#e8f2e8]"
                            : "border-0 bg-slate-100 text-slate-500 hover:bg-slate-100"
                        }
                      >
                        {row.isActive ? "نشط" : "موقوف"}
                      </Badge>
                    </td>
                    {canManageWarehouse && (
                      <td className="px-4 py-4">
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => editWarehouse(row)}
                            aria-label={`تعديل ${row.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {canDeleteWarehouse && (
                            <Button
                              variant="ghost"
                              size="icon"
                              disabled={deleteWarehouse.isPending}
                              onClick={() => {
                                if (
                                  window.confirm(
                                    `حذف المستودع ${row.name} نهائيًا؟ لا يمكن التراجع عن الحذف، ولن ينجح إذا كان المستودع مرتبطًا بمذكرة أو رصيد أو حركة مخزون.`
                                  )
                                )
                                  deleteWarehouse.mutate({ id: row.id });
                              }}
                              aria-label={`حذف ${row.name} نهائيًا`}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
      <Card className="soft-shadow overflow-hidden border-white/75 bg-white/85">
        <CardContent className="p-0">
          <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-extrabold">دليل الجهات</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                تُعرض أول أربع جهات مطابقة في كل قسم.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                value={partySearch}
                onChange={event => setPartySearch(event.target.value)}
                className="h-10 pr-9"
                placeholder="ابحث بالاسم أو الرقم التاريخي أو الهاتف"
              />
            </div>
          </div>

          <div className="grid gap-4 p-4">
            {partyGroups.map(group => (
              // <section key={group.type} className="overflow-hidden rounded-xl border border-slate-200">
              // <h3 className="bg-slate-50 px-4 py-3 text-sm font-extrabold">
              <section
                key={group.type}
                className={`overflow-hidden rounded-xl border ${partyGroupColors[group.type].section}`}
              >
                <h3
                  className={`px-4 py-3 text-sm font-extrabold ${partyGroupColors[group.type].heading}`}
                >
                  {group.title}
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[900px] text-right">
                    <thead className="bg-slate-50/80 text-xs text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3">الجهة</th>
                        <th className="px-4 py-3">التصنيف</th>
                        <th className="px-4 py-3">الهاتف</th>
                        <th className="px-4 py-3">العنوان</th>
                        <th className="px-4 py-3">الحالة</th>
                        {canManageParty && <th className="px-4 py-3">إجراء</th>}
                      </tr>
                    </thead>

                    <tbody>
                      {group.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={canManageParty ? 6 : 5}
                            className="p-6 text-center text-sm text-muted-foreground"
                          >
                            {loading
                              ? "جار تحميل الجهات…"
                              : "لا توجد جهات في هذا القسم."}
                          </td>
                        </tr>
                      ) : (
                        group.rows.map(row => (
                          <tr
                            key={row.id}
                            className="border-t border-slate-100 text-sm"
                          >
                            <td className="px-4 py-4 font-bold">{row.name}</td>

                            <td className="px-4 py-4">
                              <Badge className="border-0 bg-[#e8f2e8] text-[#39744b] hover:bg-[#e8f2e8]">
                                {partyLabel[row.type]}
                              </Badge>
                            </td>

                            <td className="px-4 py-4 text-muted-foreground">
                              {row.phone || "—"}
                            </td>

                            <td className="max-w-[260px] truncate px-4 py-4 text-muted-foreground">
                              {row.address || "—"}
                            </td>

                            <td className="px-4 py-4">
                              <Badge
                                className={
                                  row.isActive
                                    ? "border-0 bg-[#e8f2e8] text-[#39744b] hover:bg-[#e8f2e8]"
                                    : "border-0 bg-slate-100 text-slate-500 hover:bg-slate-100"
                                }
                              >
                                {row.isActive ? "نشطة" : "موقوفة"}
                              </Badge>
                            </td>

                            {canManageParty && (
                              <td className="px-4 py-4">
                                <div className="flex gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => editParty(row)}
                                    aria-label={`تعديل ${row.name}`}
                                  >
                                    <Pencil className="h-4 w-4" />
                                  </Button>

                                  {canDeactivate && row.isActive && (
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => {
                                        if (
                                          window.confirm(
                                            `تعطيل الجهة ${row.name}؟`
                                          )
                                        ) {
                                          deactivateParty.mutate({
                                            id: row.id,
                                          });
                                        }
                                      }}
                                      aria-label={`تعطيل ${row.name}`}
                                    >
                                      <Trash2 className="h-4 w-4 text-destructive" />
                                    </Button>
                                  )}
                                </div>
                              </td>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
