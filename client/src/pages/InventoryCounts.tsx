// // import { useAuth } from "@/_core/hooks/useAuth";
// // import { Badge } from "@/components/ui/badge";
// // import { Button } from "@/components/ui/button";
// // import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import { trpc } from "@/lib/trpc";
// // import { CheckCircle2, ClipboardList, Loader2, Save, Send, ShieldCheck, X } from "lucide-react";
// // import { useEffect, useState } from "react";
// // import { toast } from "sonner";

// // const statusLabels: Record<string, string> = {
// //   draft: "مسودة",
// //   pending_review: "بانتظار المراجعة",
// //   approved: "معتمد",
// //   rejected: "مرفوض",
// //   cancelled: "ملغى",
// // };

// // const today = new Date().toISOString().slice(0, 10);
// // type ActualValues = Record<number, string>;
// // type CountMaterial = {
// //   materialId: number;
// //   code: string;
// //   name: string;
// //   unit: string;
// //   bookQuantity: string;
// // };

// // export default function InventoryCountsPage() {
// //   const { user } = useAuth();
// //   const canApprove = ["admin", "reviewer"].includes(user?.role ?? "");
// //   const [countDate, setCountDate] = useState(today);
// //   const [actual, setActual] = useState<ActualValues>({});
// //   const [selectedMaterial, setSelectedMaterial] = useState<CountMaterial | null>(null);
// //   const [search, setSearch] = useState("");
// //   const [searchTerm, setSearchTerm] = useState("");

// //   useEffect(() => {
// //     const timer = window.setTimeout(() => setSearchTerm(search.trim()), 300);
// //     return () => window.clearTimeout(timer);
// //   }, [search]);

// //   const materials = trpc.inventory.countMaterials.useQuery({
// //     search: searchTerm || undefined,
// //   }, { enabled: !selectedMaterial });
// //   const counts = trpc.inventory.counts.useQuery();
// //   const utils = trpc.useUtils();
// //   const createCount = trpc.inventory.createCount.useMutation();
// //   const submitCount = trpc.inventory.submitCount.useMutation();
// //   const approveCount = trpc.inventory.approveCount.useMutation();

// //   const visibleMaterials = materials.data ?? [];

// //   const setActualQuantity = (materialId: number, value: string) => {
// //     if (!/^\d*(\.\d{0,3})?$/.test(value)) return;
// //     setActual(current => ({ ...current, [materialId]: value }));
// //   };

// //   const chooseMaterial = (material: CountMaterial) => {
// //     setSelectedMaterial(material);
// //     setSearch("");
// //     setSearchTerm("");
// //     setActual({});
// //   };

// //   const saveDraft = async (sendForReview: boolean) => {
// //     if (!selectedMaterial || actual[selectedMaterial.materialId] === undefined || actual[selectedMaterial.materialId] === "") {
// //       toast.error("اختر مادة واحدة وأدخل كميتها الفعلية.");
// //       return;
// //     }

// //     try {
// //       const result = await createCount.mutateAsync({
// //         countDate: new Date(`${countDate}T23:59:59`),
// //         items: [{
// //           materialId: selectedMaterial.materialId,
// //           actualQuantity: actual[selectedMaterial.materialId],
// //         }],
// //       });
// //       if (!Number.isSafeInteger(result.id) || result.id <= 0) {
// //         throw new Error("تعذر الحصول على رقم محضر الجرد. لم يتم إرساله للمراجعة.");
// //       }
// //       if (sendForReview) await submitCount.mutateAsync({ countId: result.id });
// //       toast.success(sendForReview ? "تم حفظ الجرد وإرساله للمراجعة." : "تم حفظ الجرد كمسودة.");
// //       setActual({});
// //       setSelectedMaterial(null);
// //       await Promise.all([
// //         counts.refetch(),
// //         utils.inventory.countMaterials.invalidate(),
// //       ]);
// //     } catch (error) {
// //       toast.error(error instanceof Error ? error.message : "تعذر حفظ محضر الجرد.");
// //     }
// //   };

// //   const approve = async (countId: number) => {
// //     try {
// //       await approveCount.mutateAsync({ countId });
// //       toast.success("تم اعتماد الجرد وترحيل فروقات المخزون.");
// //       await counts.refetch();
// //       await utils.inventory.countMaterials.invalidate();
// //     } catch (error) {
// //       toast.error(error instanceof Error ? error.message : "تعذر اعتماد الجرد.");
// //     }
// //   };

// //   return (
// //     <div dir="rtl" className="space-y-6 pb-10">
// //       <div className="flex flex-wrap items-center justify-between gap-3">
// //         <div>
// //           <h1 className="text-2xl font-bold">الجرد اليدوي</h1>
// //           <p className="mt-1 text-sm text-muted-foreground">
// //             المستودع الحالي: <strong>{user?.warehouseName || "غير محدد"}</strong>
// //           </p>
// //         </div>
// //         <ClipboardList className="h-9 w-9 text-primary" />
// //       </div>

// //       <Card>
// //         <CardHeader><CardTitle>إنشاء محضر جرد جديد</CardTitle></CardHeader>
// //         <CardContent className="space-y-4">
// //           <div className="grid gap-4 md:grid-cols-2">
// //             <div className="space-y-2">
// //               <Label htmlFor="count-date">تاريخ الجرد</Label>
// //               <Input id="count-date" type="date" value={countDate} onChange={event => setCountDate(event.target.value)} />
// //             </div>
// //             {selectedMaterial ? (
// //               <div className="space-y-2">
// //                 <Label>المادة المختارة</Label>
// //                 <div className="flex min-h-10 items-center justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2">
// //                   <span className="font-semibold text-sky-900">
// //                     {selectedMaterial.name} <span className="font-mono text-xs">({selectedMaterial.code})</span>
// //                   </span>
// //                   <Button type="button" variant="outline" size="sm" onClick={() => { setSelectedMaterial(null); setActual({}); setSearch(""); setSearchTerm(""); }}>
// //                     <X className="ml-1 h-4 w-4" /> تغيير المادة
// //                   </Button>
// //                 </div>
// //               </div>
// //             ) : (
// //               <div className="space-y-2">
// //                 <Label htmlFor="count-search">بحث عن مادة</Label>
// //                 <Input id="count-search" placeholder="ابحث بالاسم أو الكود أو الباركود في جميع المواد" value={search} onChange={event => setSearch(event.target.value)} />
// //               </div>
// //             )}
// //           </div>

// //           {selectedMaterial ? (
// //             <>
// //               <div className="grid gap-4 rounded-xl border border-sky-200 bg-sky-50 p-4 md:grid-cols-3">
// //                 <div>
// //                   <p className="text-xs text-muted-foreground">المادة</p>
// //                   <p className="mt-1 font-bold">{selectedMaterial.name}</p>
// //                   <p className="font-mono text-sm text-muted-foreground">{selectedMaterial.code}</p>
// //                 </div>
// //                 <div>
// //                   <p className="text-xs text-muted-foreground">الرصيد الدفتري</p>
// //                   <p className="mt-1 font-bold">{Number(selectedMaterial.bookQuantity).toLocaleString("ar-SY")} {selectedMaterial.unit}</p>
// //                 </div>
// //                 <div>
// //                   <Label htmlFor="actual-count">الكمية الفعلية ({selectedMaterial.unit})</Label>
// //                   <Input id="actual-count" className="mt-1 bg-white" inputMode="decimal" aria-label={`الجرد الفعلي ${selectedMaterial.name}`} value={actual[selectedMaterial.materialId] ?? ""} onChange={event => setActualQuantity(selectedMaterial.materialId, event.target.value)} placeholder="أدخل الكمية الفعلية" />
// //                   {actual[selectedMaterial.materialId] !== undefined && actual[selectedMaterial.materialId] !== "" && (
// //                     <p className="mt-2 text-sm font-semibold">
// //                       الفرق: {(Number(actual[selectedMaterial.materialId]) - Number(selectedMaterial.bookQuantity)).toLocaleString("ar-SY", { maximumFractionDigits: 3 })}
// //                     </p>
// //                   )}
// //                 </div>
// //               </div>
// //               <div className="flex flex-wrap justify-end gap-2">
// //                 <Button variant="outline" disabled={createCount.isPending} onClick={() => saveDraft(false)}><Save className="ml-2 h-4 w-4" />حفظ كمسودة</Button>
// //                 <Button disabled={createCount.isPending || submitCount.isPending} onClick={() => saveDraft(true)}><Send className="ml-2 h-4 w-4" />حفظ وإرسال للمراجعة</Button>
// //               </div>
// //             </>
// //           ) : materials.isLoading ? (
// //             <div className="flex items-center justify-center gap-2 p-8"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ تحميل مواد المستودع...</div>
// //           ) : materials.isError ? (
// //             <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700">{materials.error.message}</div>
// //           ) : (
// //             <>
// //               <p className="text-sm text-muted-foreground">
// //                 نعرض أول 10 مواد فقط. عند البحث نبحث في كامل المواد ونُظهر حتى 10 نتائج مطابقة؛ اختر مادة واحدة لإدخال جردها.
// //               </p>
// //               <div className="overflow-x-auto rounded-lg border">
// //                 <table className="w-full min-w-[720px] text-sm">
// //                   <thead className="bg-muted/60"><tr><th className="p-3 text-right">#</th><th className="p-3 text-right">الكود</th><th className="p-3 text-right">المادة</th><th className="p-3 text-right">الوحدة</th><th className="p-3 text-right">الرصيد الدفتري</th><th className="p-3 text-right">الإجراء</th></tr></thead>
// //                   <tbody>
// //                     {visibleMaterials.length === 0 ? (
// //                       <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">{searchTerm ? "لا توجد نتائج مطابقة في جميع المواد." : "لا توجد مواد فعالة في هذا المستودع."}</td></tr>
// //                     ) : visibleMaterials.map((row, index) => (
// //                       <tr key={row.materialId} tabIndex={0} onClick={() => chooseMaterial(row)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); chooseMaterial(row); } }} className="cursor-pointer border-t transition-colors hover:bg-sky-50 focus:bg-sky-50">
// //                         <td className="p-3">{index + 1}</td><td className="p-3 font-mono">{row.code}</td><td className="p-3 font-medium">{row.name}</td><td className="p-3">{row.unit}</td><td className="p-3">{Number(row.bookQuantity).toLocaleString("ar-SY")}</td><td className="p-3"><Button type="button" size="sm" variant="outline" onClick={event => { event.stopPropagation(); chooseMaterial(row); }}>اختيار</Button></td>
// //                       </tr>
// //                     ))}
// //                   </tbody>
// //                 </table>
// //               </div>
// //             </>
// //           )}
// //         </CardContent>
// //       </Card>

// //       <Card>
// //         <CardHeader><CardTitle>محاضر الجرد السابقة للمستودع</CardTitle></CardHeader>
// //         <CardContent>
// //           <div className="overflow-x-auto rounded-lg border">
// //             <table className="w-full min-w-[560px] text-sm"><thead className="bg-muted/60"><tr><th className="p-3 text-right">التاريخ</th><th className="p-3 text-right">المستودع</th><th className="p-3 text-right">الحالة</th><th className="p-3 text-right">الإجراء</th></tr></thead>
// //               <tbody>{(counts.data ?? []).map(row => <tr key={row.id} className="border-t"><td className="p-3">{new Date(row.countDate).toLocaleDateString("ar-SY")}</td><td className="p-3">{row.warehouseName ?? user?.warehouseName ?? "—"}</td><td className="p-3"><Badge variant={row.status === "approved" ? "default" : "secondary"}>{statusLabels[row.status] ?? row.status}</Badge></td><td className="p-3">{canApprove && row.status === "pending_review" ? <Button size="sm" onClick={() => approve(row.id)} disabled={approveCount.isPending}><CheckCircle2 className="ml-2 h-4 w-4" />اعتماد وترحيل</Button> : row.status === "approved" ? <span className="inline-flex items-center text-emerald-700"><ShieldCheck className="ml-1 h-4 w-4" />تم الترحيل</span> : "—"}</td></tr>)}</tbody>
// //             </table>
// //           </div>
// //         </CardContent>
// //       </Card>
// //     </div>
// //   );
// // }


// import { useAuth } from "@/_core/hooks/useAuth";
// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { trpc } from "@/lib/trpc";
// import { ClipboardList, Loader2, Save, ShieldCheck } from "lucide-react";
// import { useEffect, useState } from "react";
// import { toast } from "sonner";

// const statusLabels: Record<string, string> = {
//   draft: "مسودة",
//   pending_review: "بانتظار المراجعة",
//   approved: "معتمد",
//   rejected: "مرفوض",
//   cancelled: "ملغى",
// };

// const today = new Date().toISOString().slice(0, 10);
// type ActualValues = Record<number, string>;
// type CountMaterial = {
//   materialId: number;
//   code: string;
//   name: string;
//   unit: string;
//   bookQuantity: string;
// };

// export default function InventoryCountsPage() {
//   const { user } = useAuth();
//   const [countDate, setCountDate] = useState(today);
//   const [actual, setActual] = useState<ActualValues>({});
//   const [selectedMaterial, setSelectedMaterial] = useState<CountMaterial | null>(null);
//   const [search, setSearch] = useState("");
//   const [searchTerm, setSearchTerm] = useState("");

//   useEffect(() => {
//     const timer = window.setTimeout(() => setSearchTerm(search.trim()), 300);
//     return () => window.clearTimeout(timer);
//   }, [search]);

//   const materials = trpc.inventory.countMaterials.useQuery({
//     search: searchTerm || undefined,
//   });
//   const counts = trpc.inventory.counts.useQuery();
//   const utils = trpc.useUtils();
//   const saveDirectCount = trpc.inventory.saveDirectCount.useMutation();

//   const visibleMaterials = materials.data ?? [];

//   const setActualQuantity = (materialId: number, value: string) => {
//     if (!/^\d*(\.\d{0,3})?$/.test(value)) return;
//     setActual(current => ({ ...current, [materialId]: value }));
//   };

//   const chooseMaterial = (material: CountMaterial) => {
//     setSelectedMaterial(material);
//     setActual({});
//   };

//   const saveImmediately = async () => {
//     const quantity = selectedMaterial ? actual[selectedMaterial.materialId] : undefined;
//     if (!selectedMaterial || quantity === undefined || quantity === "") {
//       toast.error("اختر مادة وأدخل كميتها الفعلية أولًا.");
//       return;
//     }

//     try {
//       await saveDirectCount.mutateAsync({
//         countDate: new Date(`${countDate}T23:59:59`),
//         items: [{ materialId: selectedMaterial.materialId, actualQuantity: quantity }],
//       });
//       toast.success("تم حفظ الجرد وتحديث رصيد المخزون مباشرة.");
//       setActual({});
//       setSelectedMaterial(null);
//       await Promise.all([
//         counts.refetch(),
//         utils.inventory.countMaterials.invalidate(),
//       ]);
//     } catch (error) {
//       toast.error(error instanceof Error ? error.message : "تعذر حفظ الجرد.");
//     }
//   };

//   return (
//     <div dir="rtl" className="space-y-6 pb-10">
//       <div className="flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <h1 className="text-2xl font-bold">الجرد اليدوي</h1>
//           <p className="mt-1 text-sm text-muted-foreground">
//             المستودع الحالي: <strong>{user?.warehouseName || "غير محدد"}</strong>
//           </p>
//         </div>
//         <ClipboardList className="h-9 w-9 text-primary" />
//       </div>

//       <Card>
//         <CardHeader><CardTitle>إنشاء محضر جرد جديد</CardTitle></CardHeader>
//         <CardContent className="space-y-4">
//           <div className="grid items-end gap-4 md:grid-cols-2">
//             <div className="space-y-2">
//               <Label htmlFor="count-date">تاريخ الجرد</Label>
//               <Input id="count-date" type="date" value={countDate} onChange={event => setCountDate(event.target.value)} />
//             </div>
//             <div className="space-y-2">
//               <Label htmlFor="count-search">بحث عن مادة — اخترها من النتائج ثم أدخل كميتها</Label>
//               <div className="flex flex-wrap items-center gap-2">
//                 <Input id="count-search" className="min-w-[220px] flex-1" placeholder="ابحث بالاسم أو الكود أو الباركود" value={search} onChange={event => setSearch(event.target.value)} />
//                 {selectedMaterial && (
//                   <Input
//                     id="actual-count"
//                     className="w-40 bg-white"
//                     inputMode="decimal"
//                     aria-label={`الكمية الفعلية لـ ${selectedMaterial.name} (${selectedMaterial.unit})`}
//                     value={actual[selectedMaterial.materialId] ?? ""}
//                     onChange={event => setActualQuantity(selectedMaterial.materialId, event.target.value)}
//                     placeholder={`الكمية (${selectedMaterial.unit})`}
//                   />
//                 )}
//                 <Button type="button" disabled={saveDirectCount.isPending || !selectedMaterial || actual[selectedMaterial.materialId] === undefined || actual[selectedMaterial.materialId] === ""} onClick={saveImmediately}>
//                   {saveDirectCount.isPending ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
//                   حفظ فوري
//                 </Button>
//               </div>
//               {selectedMaterial && (
//                 <p className="text-xs text-muted-foreground">
//                   المادة: <strong>{selectedMaterial.name}</strong> ({selectedMaterial.code}) — الرصيد الدفتري: {Number(selectedMaterial.bookQuantity).toLocaleString("ar-SY")} {selectedMaterial.unit}
//                   {actual[selectedMaterial.materialId] !== undefined && actual[selectedMaterial.materialId] !== "" && (
//                     <> — الفرق: {(Number(actual[selectedMaterial.materialId]) - Number(selectedMaterial.bookQuantity)).toLocaleString("ar-SY", { maximumFractionDigits: 3 })}</>
//                   )}
//                 </p>
//               )}
//             </div>
//           </div>

//           {materials.isLoading ? (
//             <div className="flex items-center justify-center gap-2 p-8"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ تحميل مواد المستودع...</div>
//           ) : materials.isError ? (
//             <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700">{materials.error.message}</div>
//           ) : (
//             <>
//               <p className="text-sm text-muted-foreground">
//                 نعرض أول 10 مواد فقط. ابحث عن المادة واخترها، ثم اكتب الكمية واضغط «حفظ فوري» بجانب البحث؛ يُحدّث الرصيد مباشرة.
//               </p>
//               <div className="overflow-x-auto rounded-lg border">
//                 <table className="w-full min-w-[720px] text-sm">
//                   <thead className="bg-muted/60"><tr><th className="p-3 text-right">#</th><th className="p-3 text-right">الكود</th><th className="p-3 text-right">المادة</th><th className="p-3 text-right">الوحدة</th><th className="p-3 text-right">الرصيد الدفتري</th><th className="p-3 text-right">الإجراء</th></tr></thead>
//                   <tbody>
//                     {visibleMaterials.length === 0 ? (
//                       <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">{searchTerm ? "لا توجد نتائج مطابقة في جميع المواد." : "لا توجد مواد فعالة في هذا المستودع."}</td></tr>
//                     ) : visibleMaterials.map((row, index) => (
//                       <tr key={row.materialId} tabIndex={0} onClick={() => chooseMaterial(row)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); chooseMaterial(row); } }} className={`cursor-pointer border-t transition-colors hover:bg-sky-50 focus:bg-sky-50 ${selectedMaterial?.materialId === row.materialId ? "bg-sky-50" : ""}`}>
//                         <td className="p-3">{index + 1}</td><td className="p-3 font-mono">{row.code}</td><td className="p-3 font-medium">{row.name}</td><td className="p-3">{row.unit}</td><td className="p-3">{Number(row.bookQuantity).toLocaleString("ar-SY")}</td><td className="p-3"><Button type="button" size="sm" variant="outline" onClick={event => { event.stopPropagation(); chooseMaterial(row); }}>{selectedMaterial?.materialId === row.materialId ? "مختارة" : "اختيار"}</Button></td>
//                       </tr>
//                     ))}
//                   </tbody>
//                 </table>
//               </div>
//             </>
//           )}
//         </CardContent>
//       </Card>

//       <Card>
//         <CardHeader><CardTitle>محاضر الجرد السابقة للمستودع</CardTitle></CardHeader>
//         <CardContent>
//           <div className="overflow-x-auto rounded-lg border">
//             <table className="w-full min-w-[560px] text-sm"><thead className="bg-muted/60"><tr><th className="p-3 text-right">التاريخ</th><th className="p-3 text-right">المستودع</th><th className="p-3 text-right">الحالة</th><th className="p-3 text-right">الإجراء</th></tr></thead>
//               <tbody>{(counts.data ?? []).map(row => <tr key={row.id} className="border-t"><td className="p-3">{new Date(row.countDate).toLocaleDateString("ar-SY")}</td><td className="p-3">{row.warehouseName ?? user?.warehouseName ?? "—"}</td><td className="p-3"><Badge variant={row.status === "approved" ? "default" : "secondary"}>{statusLabels[row.status] ?? row.status}</Badge></td><td className="p-3">{row.status === "approved" ? <span className="inline-flex items-center text-emerald-700"><ShieldCheck className="ml-1 h-4 w-4" />تم الترحيل</span> : "—"}</td></tr>)}</tbody>
//             </table>
//           </div>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }




import { useAuth } from "@/_core/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ClipboardList, Loader2, Save, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const statusLabels: Record<string, string> = {
  draft: "مسودة",
  pending_review: "بانتظار المراجعة",
  approved: "معتمد",
  rejected: "مرفوض",
  cancelled: "ملغى",
};

const today = new Date().toISOString().slice(0, 10);
type ActualValues = Record<number, string>;
type CountMaterial = {
  materialId: number;
  code: string;
  name: string;
  unit: string;
  bookQuantity: string;
};

export default function InventoryCountsPage() {
  const { user } = useAuth();
  const [countDate, setCountDate] = useState(today);
  const [actual, setActual] = useState<ActualValues>({});
  const [selectedMaterial, setSelectedMaterial] = useState<CountMaterial | null>(null);
  const [search, setSearch] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(search.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const materials = trpc.inventory.countMaterials.useQuery({
    search: searchTerm || undefined,
  });
  const counts = trpc.inventory.counts.useQuery();
  const utils = trpc.useUtils();
  const saveDirectCount = trpc.inventory.saveDirectCount.useMutation();

  const visibleMaterials = materials.data ?? [];

  const setActualQuantity = (materialId: number, value: string) => {
    if (!/^\d*(\.\d{0,3})?$/.test(value)) return;
    setActual(current => ({ ...current, [materialId]: value }));
  };

  const chooseMaterial = (material: CountMaterial) => {
    setSelectedMaterial(material);
    setSearch(material.name);
    setSearchTerm(material.name.trim());
    setActual({});
  };

  const saveImmediately = async () => {
    const quantity = selectedMaterial ? actual[selectedMaterial.materialId] : undefined;
    if (!selectedMaterial || quantity === undefined || quantity === "") {
      toast.error("اختر مادة وأدخل كميتها الفعلية أولًا.");
      return;
    }

    try {
      await saveDirectCount.mutateAsync({
        countDate: new Date(`${countDate}T23:59:59`),
        items: [{ materialId: selectedMaterial.materialId, actualQuantity: quantity }],
      });
      toast.success("تم حفظ الجرد وتحديث رصيد المخزون مباشرة.");
      setActual({});
      setSelectedMaterial(null);
      await Promise.all([
        counts.refetch(),
        utils.inventory.countMaterials.invalidate(),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر حفظ الجرد.");
    }
  };

  return (
    <div dir="rtl" className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">الجرد اليدوي</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            المستودع الحالي: <strong>{user?.warehouseName || "غير محدد"}</strong>
          </p>
        </div>
        <ClipboardList className="h-9 w-9 text-primary" />
      </div>

      <Card>
        <CardHeader><CardTitle>إنشاء محضر جرد جديد</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid items-end gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="count-date">تاريخ الجرد</Label>
              <Input id="count-date" type="date" value={countDate} onChange={event => setCountDate(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="count-search">بحث عن مادة — اخترها من النتائج ثم أدخل كميتها</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Input id="count-search" className="min-w-[220px] flex-1" placeholder="ابحث بالاسم أو الكود أو الباركود" value={search} onChange={event => setSearch(event.target.value)} />
                {selectedMaterial && (
                  <Input
                    id="actual-count"
                    className="w-40 bg-white"
                    inputMode="decimal"
                    aria-label={`الكمية الفعلية لـ ${selectedMaterial.name} (${selectedMaterial.unit})`}
                    value={actual[selectedMaterial.materialId] ?? ""}
                    onChange={event => setActualQuantity(selectedMaterial.materialId, event.target.value)}
                    placeholder={`الكمية (${selectedMaterial.unit})`}
                  />
                )}
                <Button type="button" disabled={saveDirectCount.isPending || !selectedMaterial || actual[selectedMaterial.materialId] === undefined || actual[selectedMaterial.materialId] === ""} onClick={saveImmediately}>
                  {saveDirectCount.isPending ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Save className="ml-2 h-4 w-4" />}
                  حفظ فوري
                </Button>
              </div>
              {selectedMaterial && (
                <p className="text-xs text-muted-foreground">
                  المادة: <strong>{selectedMaterial.name}</strong> ({selectedMaterial.code}) — الرصيد الدفتري: {Number(selectedMaterial.bookQuantity).toLocaleString("ar-SY")} {selectedMaterial.unit}
                  {actual[selectedMaterial.materialId] !== undefined && actual[selectedMaterial.materialId] !== "" && (
                    <> — الفرق: {(Number(actual[selectedMaterial.materialId]) - Number(selectedMaterial.bookQuantity)).toLocaleString("ar-SY", { maximumFractionDigits: 3 })}</>
                  )}
                </p>
              )}
            </div>
          </div>

          {materials.isLoading ? (
            <div className="flex items-center justify-center gap-2 p-8"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ تحميل مواد المستودع...</div>
          ) : materials.isError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700">{materials.error.message}</div>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                نعرض أول 10 مواد فقط. ابحث عن المادة واخترها، ثم اكتب الكمية واضغط «حفظ فوري» بجانب البحث؛ يُحدّث الرصيد مباشرة.
              </p>
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-muted/60"><tr><th className="p-3 text-right">#</th><th className="p-3 text-right">الكود</th><th className="p-3 text-right">المادة</th><th className="p-3 text-right">الوحدة</th><th className="p-3 text-right">الرصيد الدفتري</th><th className="p-3 text-right">الإجراء</th></tr></thead>
                  <tbody>
                    {visibleMaterials.length === 0 ? (
                      <tr><td colSpan={6} className="p-6 text-center text-muted-foreground">{searchTerm ? "لا توجد نتائج مطابقة في جميع المواد." : "لا توجد مواد فعالة في هذا المستودع."}</td></tr>
                    ) : visibleMaterials.map((row, index) => (
                      <tr key={row.materialId} tabIndex={0} onClick={() => chooseMaterial(row)} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); chooseMaterial(row); } }} className={`cursor-pointer border-t transition-colors hover:bg-sky-50 focus:bg-sky-50 ${selectedMaterial?.materialId === row.materialId ? "bg-sky-50" : ""}`}>
                        <td className="p-3">{index + 1}</td><td className="p-3 font-mono">{row.code}</td><td className="p-3 font-medium">{row.name}</td><td className="p-3">{row.unit}</td><td className="p-3">{Number(row.bookQuantity).toLocaleString("ar-SY")}</td><td className="p-3"><Button type="button" size="sm" variant="outline" onClick={event => { event.stopPropagation(); chooseMaterial(row); }}>{selectedMaterial?.materialId === row.materialId ? "مختارة" : "اختيار"}</Button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>محاضر الجرد السابقة للمستودع</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[560px] text-sm"><thead className="bg-muted/60"><tr><th className="p-3 text-right">التاريخ</th><th className="p-3 text-right">المستودع</th><th className="p-3 text-right">الحالة</th><th className="p-3 text-right">الإجراء</th></tr></thead>
              <tbody>{(counts.data ?? []).map(row => <tr key={row.id} className="border-t"><td className="p-3">{new Date(row.countDate).toLocaleDateString("ar-SY")}</td><td className="p-3">{row.warehouseName ?? user?.warehouseName ?? "—"}</td><td className="p-3"><Badge variant={row.status === "approved" ? "default" : "secondary"}>{statusLabels[row.status] ?? row.status}</Badge></td><td className="p-3">{row.status === "approved" ? <span className="inline-flex items-center text-emerald-700"><ShieldCheck className="ml-1 h-4 w-4" />تم الترحيل</span> : "—"}</td></tr>)}</tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
