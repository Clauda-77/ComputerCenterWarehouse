import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { displayMemoNumber } from "@/lib/memoNumber";
import { BarChart3, ClipboardCheck, Landmark, RefreshCw, Search } from "lucide-react";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";

const formatDate = (value: Date | string | null) =>
  value ? new Intl.DateTimeFormat("ar-SY", { dateStyle: "medium" }).format(new Date(value)) : "—";
const formatAmount = (value: string | number | null, currency = "SYP") =>
  `${Number(value ?? 0).toLocaleString("ar-SY", { maximumFractionDigits: 2 })} ${currency}`;
function toBase64(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

type ImportResult = { isValid: boolean; totalRows: number; missingColumns: string[]; warnings: string[] };
type OfficialMemoListPreview = {
  isValid: boolean;
  totalRows: number;
  validRows: number;
  errors: string[];
  sample: Array<{ serialNumber: string | null; memoNumber: string; memoDate: Date | string }>;
};

export default function FinancePage() {
  const { isAuthenticated, user } = useAuth();
  const canUse = isAuthenticated && ["warehouse_keeper", "reviewer", "admin"].includes(user?.role ?? "");
  const canImport = user?.role === "admin";
  const canManageOfficialList = user?.role === "reviewer" || user?.role === "admin";
  const entries = trpc.finance.entries.useQuery(undefined, { enabled: canUse });
  const reconciliation = trpc.finance.reconciliationSummary.useQuery(undefined, { enabled: canUse });
  const officialMemoList = trpc.finance.officialMemoList.useQuery(undefined, { enabled: canUse });

  const [search, setSearch] = useState("");
  const [financeFile, setFinanceFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [officialListFile, setOfficialListFile] = useState<File | null>(null);
  const [officialListPreview, setOfficialListPreview] = useState<OfficialMemoListPreview | null>(null);
  const [financialNumber, setFinancialNumber] = useState("");
  const [folderNumber, setFolderNumber] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [manualSerial, setManualSerial] = useState("");
  const [manualMemoNumber, setManualMemoNumber] = useState("");
  const [manualMemoDate, setManualMemoDate] = useState("");

  const reconcileAll = trpc.finance.reconcileAll.useMutation({
    onSuccess: async result => {
      await reconciliation.refetch();
      toast.success(`تم فحص ${result.total} مذكرة: ${result.matched} موجودة في الكشف، ${result.notFound} غير موجودة.`);
    },
    onError: error => toast.error(error.message || "تعذر تشغيل المطابقة الجماعية."),
  });
  const reconcileManual = trpc.finance.reconcileManual.useMutation({
    onSuccess: async result => {
      await reconciliation.refetch();
      toast.success(`تم فحص ${result.total} مذكرة: ${result.matched} موجودة في الكشف، ${result.notFound} غير موجودة.`);
    },
    onError: error => toast.error(error.message || "تعذر تشغيل المطابقة اليدوية."),
  });
  const validateImport = trpc.finance.validateImport.useMutation({
    onSuccess: result => setImportResult(result),
    onError: error => toast.error(error.message || "تعذر فحص ملف القيود المالية."),
  });
  const commitImport = trpc.finance.commitImport.useMutation({
    onSuccess: async result => {
      await entries.refetch();
      setFinanceFile(null);
      setImportResult(null);
      toast.success(result.summary);
    },
    onError: error => toast.error(error.message || "تعذر اعتماد ملف القيود المالية."),
  });
  const validateOfficialList = trpc.finance.validateOfficialMemoListImport.useMutation({
    onSuccess: result => setOfficialListPreview(result),
    onError: error => toast.error(error.message || "تعذر قراءة كشف أرقام المالية."),
  });
  const commitOfficialList = trpc.finance.commitOfficialMemoListImport.useMutation({
    onSuccess: async result => {
      await officialMemoList.refetch();
      setOfficialListFile(null);
      setOfficialListPreview(null);
      toast.success(`تم اعتماد كشف المالية: ${result.summary}`);
    },
    onError: error => toast.error(error.message || "تعذر اعتماد كشف أرقام المالية."),
  });
  const addOfficialListEntry = trpc.finance.addOfficialMemoListEntry.useMutation({
    onSuccess: async () => {
      await officialMemoList.refetch();
      setManualSerial("");
      setManualMemoNumber("");
      setManualMemoDate("");
      toast.success("تمت إضافة رقم المذكرة إلى كشف المالية الرسمي.");
    },
    onError: error => toast.error(error.message || "تعذرت إضافة رقم المذكرة."),
  });

  const inspectFinanceFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setFinanceFile(file);
    setImportResult(null);
    if (!file) return;
    if (!/\.(xls|xlsx|csv|docx|pdf)$/i.test(file.name)) {
      toast.error("الصيغة غير مدعومة. يقبل سجل القيود Excel وCSV وWord ‏(.docx) وPDF نصي.");
      setFinanceFile(null);
      event.target.value = "";
      return;
    }
    try { validateImport.mutate({ base64: await toBase64(file), filename: file.name }); }
    catch { toast.error("تعذر قراءة ملف القيود المالية."); }
  };
  const inspectOfficialListFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setOfficialListFile(file);
    setOfficialListPreview(null);
    if (!file) return;
    if (!/\.(xls|xlsx|csv|docx)$/i.test(file.name)) {
      toast.error("كشف المذكرات يقبل Excel أو CSV أو Word ‏(.docx). إذا كان صورة ممسوحة، أدخلي الصفوف يدويًا.");
      setOfficialListFile(null);
      event.target.value = "";
      return;
    }
    try { validateOfficialList.mutate({ base64: await toBase64(file), filename: file.name }); }
    catch { toast.error("تعذر قراءة كشف أرقام المالية."); }
  };
  const submitManualReconciliation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!financialNumber.trim() || !folderNumber.trim() || !/^\d{4}$/.test(year)) {
      toast.error("أدخلي الرقم المالي ورقم المجلد والسنة بشكل صحيح.");
      return;
    }
    reconcileManual.mutate({ financialNumber: financialNumber.trim(), folderNumber: folderNumber.trim(), year: Number(year) });
  };
  const submitManualOfficialEntry = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!manualMemoNumber.trim() || !manualMemoDate) {
      toast.error("أدخلي رقم المذكرة وتاريخها.");
      return;
    }
    addOfficialListEntry.mutate({
      serialNumber: manualSerial.trim() || undefined,
      memoNumber: manualMemoNumber.trim(),
      memoDate: new Date(`${manualMemoDate}T12:00:00Z`),
    });
  };
  const commitOfficialMemoList = async () => {
    if (!officialListFile || !officialListPreview?.isValid) return;
    commitOfficialList.mutate({ base64: await toBase64(officialListFile), filename: officialListFile.name });
  };
  const commitFinanceFile = async () => {
    if (!financeFile || !importResult?.isValid) return;
    commitImport.mutate({ base64: await toBase64(financeFile), filename: financeFile.name });
  };

  const rows = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return (entries.data ?? []).filter(row => !term || [row.entryNumber, row.invoiceNumber, row.referenceNumber, row.warehouseName, row.description, row.disbursementNumber, row.receiptMemoNumber].some(value => String(value ?? "").toLocaleLowerCase().includes(term)));
  }, [entries.data, search]);
  const reconciliationRows = reconciliation.data ?? [];
  const matchedRows = reconciliationRows.filter(row => row.status === "matched");
  const mismatchRows = reconciliationRows.filter(row => row.status === "mismatch");
  const notFoundRows = reconciliationRows.filter(row => row.status === "not_found");
  const varianceByWarehouse = Object.values(reconciliationRows.reduce<Record<string, { name: string; total: number }>>((groups, row) => {
    const key = String(row.warehouseId);
    const current = groups[key] ?? { name: row.warehouseName, total: 0 };
    current.total += Math.abs(Number(row.differenceAmount ?? 0));
    groups[key] = current;
    return groups;
  }, {})).filter(row => row.total > 0).sort((a, b) => b.total - a.total);
  const maxVariance = Math.max(...varianceByWarehouse.map(row => row.total), 1);

  if (!isAuthenticated) return <div className="mx-auto max-w-2xl py-16 text-center" dir="rtl"><Landmark className="mx-auto h-12 w-12 text-[#17698a]" /><h1 className="mt-4 text-2xl font-extrabold">دفتر المالية</h1><p className="mt-3 text-sm text-muted-foreground">سجّلي الدخول للوصول إلى سجلات المالية.</p></div>;
  if (!canUse) return <div className="mx-auto max-w-2xl py-16 text-center" dir="rtl"><Landmark className="mx-auto h-12 w-12 text-[#17698a]" /><h1 className="mt-4 text-2xl font-extrabold">دفتر المالية</h1><p className="mt-3 text-sm text-muted-foreground">ليس لديك صلاحية الوصول إلى دفتر المالية.</p></div>;

  return <div className="mx-auto max-w-[1480px] space-y-6" dir="rtl">
    <section>
      <p className="text-sm font-semibold text-[#17698a]">المالية والمطابقة</p>
      <h1 className="mt-1 text-3xl font-extrabold tracking-tight">كشف أرقام المذكرات المالية</h1>
     </section>

 

    <Card className="soft-shadow border-[#b7d4e0] bg-white/90"><CardContent className="p-5">
      <div><h2 className="text-lg font-extrabold text-[#07518e]">استيراد كشف المالية الرسمي</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">يدعم ملف Excel أو CSV أو Word ‏(.docx) بجدول عناوينه: التسلسل، رقم المذكرة، تاريخها. يمكن وضع مجموعتين من الأعمدة جنبًا إلى جنب مثل الورقة. الصورة الممسوحة لا تُقرأ آليًا، استخدمي الإدخال اليدوي لها.</p></div>
      {canImport ? <div className="mt-4 flex flex-wrap items-center gap-3"><input type="file" accept=".xls,.xlsx,.csv,.docx" onChange={inspectOfficialListFile} className="block max-w-full text-sm" />{officialListFile && <span className="text-xs font-semibold text-[#17698a]">{officialListFile.name}</span>}{officialListPreview?.isValid && <Button type="button" disabled={commitOfficialList.isPending} onClick={commitOfficialMemoList} className="bg-[#17698a]">{commitOfficialList.isPending ? "جار اعتماد الكشف…" : "اعتماد كشف الأرقام"}</Button>}</div> : <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-muted-foreground">استيراد الملفات متاح للمدير؛ يمكن للمراجع إضافة الأرقام يدويًا أدناه.</p>}
      {officialListPreview && <div className={`mt-4 rounded-xl p-3 text-sm ${officialListPreview.isValid ? "bg-[#e8f2e8] text-[#39744b]" : "bg-[#fdebed] text-[#ab5062]"}`}><p className="font-bold">{officialListPreview.isValid ? `تم التعرف على ${officialListPreview.validRows} صف صالح من أصل ${officialListPreview.totalRows}. راجعي العينة قبل الاعتماد.` : "تعذر اعتماد الكشف؛ راجعي أخطاء القراءة أدناه."}</p>{officialListPreview.errors.map((error, index) => <p key={`${index}-${error}`} className="mt-1">{error}</p>)}{officialListPreview.sample.length > 0 && <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[420px] text-right text-xs"><thead><tr><th className="p-2">التسلسل</th><th className="p-2">رقم المذكرة</th><th className="p-2">التاريخ</th></tr></thead><tbody>{officialListPreview.sample.map((row, index) => <tr key={`${row.memoNumber}-${index}`} className="border-t border-slate-200"><td className="p-2">{row.serialNumber || "—"}</td><td className="p-2 font-bold">{row.memoNumber}</td><td className="p-2">{formatDate(row.memoDate)}</td></tr>)}</tbody></table></div>}</div>}
    </CardContent></Card>

    {canManageOfficialList && <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><div><h2 className="text-lg font-extrabold text-[#07518e]">إضافة صف من الكشف يدويًا</h2><p className="mt-1 text-sm text-muted-foreground">اكتبي القيم كما تظهر في الورقة الرسمية؛ لا يُنشأ قيد بمبلغ.</p>
    </div>
      <form onSubmit={submitManualOfficialEntry} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {/* <label className="space-y-1 text-sm font-semibold">التسلسل (اختياري) */}
          {/* <Input value={manualSerial} onChange={event => setManualSerial(event.target.value)} maxLength={64} placeholder="مثال: ١" /> */}
          {/* </label> */}
          <label className="space-y-1 text-sm font-semibold">رقم المذكرة<Input value={manualMemoNumber} onChange={event => setManualMemoNumber(event.target.value)} maxLength={128} required placeholder="الرقم الوارد بالكشف" /></label><label className="space-y-1 text-sm font-semibold">تاريخ المذكرة<Input type="date" value={manualMemoDate} onChange={event => setManualMemoDate(event.target.value)} required /></label><div className="flex items-end"><Button type="submit" disabled={addOfficialListEntry.isPending} className="w-full bg-[#17698a]">{addOfficialListEntry.isPending ? "جار الحفظ…" : "إضافة إلى الكشف"}</Button></div></form></CardContent></Card>}

    <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><div><h2 className="text-lg font-extrabold text-[#07518e]">مطابقة المذكرات</h2><p className="mt-1 text-sm leading-6 text-muted-foreground">أدخلي الرقم المالي/رقم المذكرة ورقم المجلد والسنة. سيقتصر البحث على الاستلام والتركيب/التنسيق التي تحمل رقمًا ماليًا، ضمن مستودعات حسابك، ويتحقق من وجود الرقم في الكشف الرسمي.</p></div><form onSubmit={submitManualReconciliation} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><label className="space-y-1 text-sm font-semibold">الرقم المالي / رقم المذكرة<Input value={financialNumber} onChange={event => setFinancialNumber(event.target.value)} maxLength={100} required placeholder="رقم المذكرة في كشف المالية" /></label><label className="space-y-1 text-sm font-semibold">رقم المجلد<Input value={folderNumber} onChange={event => setFolderNumber(event.target.value)} maxLength={100} required placeholder="رقم المجلد" /></label><label className="space-y-1 text-sm font-semibold">السنة<Input type="number" min={1900} max={2200} value={year} onChange={event => setYear(event.target.value)} required /></label><div className="flex items-end"><Button type="submit" disabled={reconcileManual.isPending || user?.role === "warehouse_keeper"} className="w-full bg-[#17698a]">{reconcileManual.isPending ? "جار المطابقة…" : "مطابقة القيم"}</Button></div></form></CardContent></Card>

    <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bfe3f4] bg-white/85 p-4"><div><p className="font-extrabold text-[#07518e]">فحص جميع المذكرات المؤهلة</p><p className="mt-1 text-xs text-muted-foreground">يفحص أرقام الاستلام والتركيب/التنسيق المسجلة ويقارنها بكشف المالية الرسمي.</p></div><Button type="button" disabled={reconcileAll.isPending || user?.role === "warehouse_keeper"} onClick={() => reconcileAll.mutate()} className="bg-[#17698a]"><RefreshCw className={`ml-2 h-4 w-4 ${reconcileAll.isPending ? "animate-spin" : ""}`} />{reconcileAll.isPending ? "جار الفحص…" : "فحص المذكرات المؤهلة"}</Button></section>

    <section className="grid gap-3 md:grid-cols-3"><Card className="border-[#b8dfc1] bg-[#f1fbf2]"><CardContent className="p-5"><p className="text-sm font-bold text-[#39744b]">أرقام موجودة في الكشف</p><p className="mt-2 text-3xl font-extrabold text-[#39744b]">{matchedRows.length}</p><p className="mt-1 text-xs text-[#39744b]">تم العثور على رقم المذكرة الرسمي</p></CardContent></Card><Card className="border-[#f1d39d] bg-[#fff9ed]"><CardContent className="p-5"><p className="text-sm font-bold text-[#a4650b]">اختلافات مالية قديمة</p><p className="mt-2 text-3xl font-extrabold text-[#a4650b]">{mismatchRows.length}</p><p className="mt-1 text-xs text-[#a4650b]">نتائج من قيود مالية تفصيلية سابقة</p></CardContent></Card><Card className="border-[#efc0c9] bg-[#fff4f5]"><CardContent className="p-5"><p className="text-sm font-bold text-[#ab5062]">الرقم غير موجود بالكشف</p><p className="mt-2 text-3xl font-extrabold text-[#ab5062]">{notFoundRows.length}</p><p className="mt-1 text-xs text-[#ab5062]">لم يُعثر على رقم مطابق في القائمة الرسمية</p></CardContent></Card></section>

    <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><h2 className="mb-4 text-xl font-extrabold text-[#07518e]">نتائج المطابقة</h2><div className="overflow-x-auto"><table className="w-full min-w-[1200px] text-right text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th className="px-3 py-3">الحالة</th><th className="px-3 py-3">رقم الفاتورة</th><th className="px-3 py-3">الرقم المالي على المذكرة</th><th className="px-3 py-3">مذكرة المستودع</th><th className="px-3 py-3">رقم المذكرة في كشف المالية</th><th className="px-3 py-3">تاريخها</th><th className="px-3 py-3">المستودع</th><th className="px-3 py-3">فرق المبلغ</th></tr></thead><tbody>{reconciliationRows.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-muted-foreground">لم يتم تشغيل المطابقة بعد.</td></tr>}{reconciliationRows.map(row => <tr key={row.reconciliationId} className="border-t border-slate-100"><td className="px-3 py-3"><Badge className={row.status === "matched" ? "border-0 bg-[#e8f2e8] text-[#39744b]" : row.status === "mismatch" ? "border-0 bg-[#fff1dc] text-[#a4650b]" : "border-0 bg-[#fdebed] text-[#ab5062]"}>{row.status === "matched" ? "موجود بالكشف" : row.status === "mismatch" ? "اختلاف مالي" : "غير موجود بالكشف"}</Badge></td><td className="px-3 py-3">{row.invoiceNumber || "—"}</td><td className="px-3 py-3 font-bold">{row.memoFinancialNumber || "—"}</td><td className="px-3 py-3">{displayMemoNumber(row.sourceMemoNumber, row.memoNumber)}</td><td className="px-3 py-3 font-bold">{row.officialMemoNumber || row.receiptMemoNumber || "—"}</td><td className="px-3 py-3">{formatDate(row.officialMemoDate)}</td><td className="px-3 py-3">{row.warehouseName}</td><td className="px-3 py-3 font-bold">{row.differenceAmount == null ? "—" : formatAmount(row.differenceAmount)}</td></tr>)}</tbody></table></div></CardContent></Card>

    <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><div className="mb-4 flex items-center gap-2"><BarChart3 className="h-5 w-5 text-[#07518e]" /><h2 className="text-xl font-extrabold text-[#07518e]">الفروقات من سجلات القيود التفصيلية</h2></div>{varianceByWarehouse.length === 0 ? <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-muted-foreground">لا توجد فروقات مالية معروضة. كشف أرقام المذكرات لا يتضمن مبالغ.</p> : <div className="space-y-4">{varianceByWarehouse.map(row => <div key={row.name}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="font-bold">{row.name}</span><span className="font-extrabold text-[#ab5062]">{formatAmount(row.total)}</span></div><div className="h-4 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#d9442f]" style={{ width: `${Math.max((row.total / maxVariance) * 100, 3)}%` }} /></div></div>)}</div>}</CardContent></Card>

    <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><div className="mb-4"><h2 className="text-xl font-extrabold text-[#07518e]">الأرقام المستوردة من كشف المالية</h2><p className="mt-1 text-xs text-muted-foreground">هذه القائمة هي المرجع الرسمي للمطابقة، وتعرض الصفوف المستوردة والمدخلة يدويًا.</p></div><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-right text-sm"><thead className="bg-slate-50 text-xs text-muted-foreground"><tr><th className="px-3 py-3">التسلسل</th><th className="px-3 py-3">رقم المذكرة</th><th className="px-3 py-3">التاريخ</th><th className="px-3 py-3">طريقة الإدخال</th><th className="px-3 py-3">اسم الملف</th></tr></thead><tbody>{officialMemoList.isLoading && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">جار تحميل كشف المالية…</td></tr>}{officialMemoList.isError && <tr><td colSpan={5} className="p-8 text-center text-destructive">تعذر تحميل كشف المالية. تأكدي من تطبيق الترحيل.</td></tr>}{!officialMemoList.isLoading && !officialMemoList.isError && (officialMemoList.data ?? []).length === 0 && <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">لم تُضف أرقام من الكشف بعد.</td></tr>}{(officialMemoList.data ?? []).map(row => <tr key={row.id} className="border-t border-slate-100"><td className="px-3 py-3">{row.serialNumber || "—"}</td><td className="px-3 py-3 font-bold">{row.memoNumber}</td><td className="px-3 py-3">{formatDate(row.memoDate)}</td><td className="px-3 py-3"><Badge className="border-0 bg-[#eef8ff] text-[#17698a]">{row.source === "manual" ? "يدوي" : row.source === "word" ? "Word" : "Excel/CSV"}</Badge></td><td className="px-3 py-3">{row.sourceFilename || "—"}</td></tr>)}</tbody></table></div></CardContent></Card>

    {canImport && <Card className="soft-shadow border-dashed border-[#b7d4e0] bg-white/85"><CardContent className="p-5"><h2 className="text-lg font-extrabold text-[#07518e]">استيراد القيود المالية التفصيلية (اختياري)</h2><p className="mt-1 text-xs leading-6 text-muted-foreground">هذا المسار لملفات القيود التي تتضمن رقم القيد والتاريخ والقيمة والمستودع، وليس للكشف الورقي الذي يتضمن رقم المذكرة وتاريخها فقط.</p><div className="mt-4 flex flex-wrap items-center gap-3"><input type="file" accept=".xls,.xlsx,.csv,.docx,.pdf" onChange={inspectFinanceFile} className="block max-w-full text-sm" />{financeFile && <span className="text-xs font-semibold text-[#17698a]">{financeFile.name}</span>}{importResult?.isValid && <Button type="button" disabled={commitImport.isPending} onClick={commitFinanceFile} className="bg-[#17698a]">{commitImport.isPending ? "جار الاعتماد…" : "اعتماد سجلات القيود"}</Button>}</div>{importResult && <div className={`mt-4 rounded-xl p-3 text-sm ${importResult.isValid ? "bg-[#e8f2e8] text-[#39744b]" : "bg-[#fdebed] text-[#ab5062]"}`}><p className="font-bold">{importResult.isValid ? `الملف صالح — ${importResult.totalRows.toLocaleString("ar")} صف` : `الملف يحتاج تصحيحًا — الأعمدة الناقصة: ${importResult.missingColumns.join("، ") || "الملف فارغ"}`}</p>{importResult.warnings.map(warning => <p key={warning} className="mt-1">تنبيه: {warning}</p>)}</div>}</CardContent></Card>}

    <Card className="soft-shadow border-white/75 bg-white/85"><CardContent className="p-5"><div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div><h2 className="text-xl font-extrabold text-[#07518e]">سجلات القيود المالية التفصيلية</h2><p className="mt-1 text-xs text-muted-foreground">تظهر القيود المستوردة ضمن المستودعات المسموحة لحسابك.</p></div><div className="relative w-full lg:max-w-md"><Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" /><Input value={search} onChange={event => setSearch(event.target.value)} className="h-10 rounded-xl pr-9" placeholder="ابحث برقم القيد أو الفاتورة أو المرجع أو المستودع" /></div></div><div className="overflow-x-auto"><table className="w-full min-w-[1250px] text-right"><thead className="border-y border-slate-100 bg-slate-50/80 text-xs text-muted-foreground"><tr><th className="px-4 py-3">التاريخ</th><th className="px-4 py-3">رقم القيد</th><th className="px-4 py-3">الفاتورة</th><th className="px-4 py-3">أمر الصرف</th><th className="px-4 py-3">مذكرة الاستلام</th><th className="px-4 py-3">الرقم المالي/المرجع</th><th className="px-4 py-3">المستودع</th><th className="px-4 py-3">القيمة</th><th className="px-4 py-3">المصدر</th></tr></thead><tbody>{entries.isLoading && <tr><td colSpan={9} className="p-10 text-center text-sm text-muted-foreground">جار تحميل سجلات القيود…</td></tr>}{entries.isError && <tr><td colSpan={9} className="p-10 text-center text-sm text-destructive">تعذر تحميل سجلات القيود المالية.</td></tr>}{!entries.isLoading && !entries.isError && rows.length === 0 && <tr><td colSpan={9} className="p-10 text-center text-sm text-muted-foreground">لا توجد قيود مالية تفصيلية مطابقة.</td></tr>}{rows.map(row => <tr key={row.id} className="border-b border-slate-100 text-sm"><td className="px-4 py-4 text-slate-600">{formatDate(row.entryDate)}</td><td className="px-4 py-4 font-bold text-[#07518e]">{row.entryNumber}</td><td className="px-4 py-4">{row.invoiceNumber || "—"}</td><td className="px-4 py-4">{row.disbursementNumber || "—"}</td><td className="px-4 py-4 font-semibold text-[#17698a]">{row.receiptMemoNumber || "—"}</td><td className="px-4 py-4">{row.referenceNumber || "—"}</td><td className="px-4 py-4 font-semibold text-[#17698a]">{row.warehouseName}</td><td className="px-4 py-4 font-bold">{formatAmount(row.amount, row.currency)}</td><td className="px-4 py-4"><Badge className="border-0 bg-[#eef8ff] text-[#17698a] hover:bg-[#eef8ff]">{row.source === "excel" ? "استيراد المالية" : row.source === "legacy" ? "سجل قديم" : "سجل مالي"}</Badge></td></tr>)}</tbody></table></div></CardContent></Card>
  </div>;
}
