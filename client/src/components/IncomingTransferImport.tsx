import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { ArrowDownToLine, CheckCircle2, Download, Loader2, PackageCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function IncomingTransferImport() {
  const { isAuthenticated, user } = useAuth();
  const [open, setOpen] = useState(false);
  const canUse = isAuthenticated && ["data_entry", "warehouse_keeper", "admin"].includes(user?.role ?? "");
  const pending = trpc.incomingTransfers.pending.useQuery(undefined, {
    enabled: canUse,
  });
  const importMutation = trpc.incomingTransfers.import.useMutation();
  const utils = trpc.useUtils();
  const rows = pending.data ?? [];

  if (!canUse) return null;

  const importInvoice = async (sourceMemoId: number) => {
    try {
      await importMutation.mutateAsync({ sourceMemoId });
      toast.success("تم استيراد الفاتورة وتخزينها كمذكرة استلام.");
      await Promise.all([
        pending.refetch(),
        utils.memos.list.invalidate({ type: "inbound" }),
        utils.entities.overview.invalidate(),
      ]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر استيراد الفاتورة.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" className="relative border-[#8bcde8] text-[#07518e]">
          <Download className="ml-2 h-4 w-4" />
          استيراد فواتير التسليم
          {rows.length > 0 && (
            <Badge className="mr-2 min-w-6 justify-center rounded-full bg-[#d9442f] px-1.5 text-white">
              {rows.length}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PackageCheck className="h-5 w-5 text-[#0876ba]" />
            فواتير التسليم الموجهة إلى {user?.warehouseName || "المستودع الحالي"}
          </DialogTitle>
          <DialogDescription>
            تظهر هنا فواتير التسليم التي وجّهها مستودع آخر إلى مستودعك. يمكنك مراجعة بيانات الفاتورة ثم استيرادها كمذكرة استلام مرتبطة بمذكرة التسليم المصدر.
          </DialogDescription>
        </DialogHeader>

        {pending.isLoading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> جارٍ البحث عن الفواتير...</div>
        ) : pending.isError ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{pending.error.message}</div>
        ) : rows.length === 0 ? (
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            <ArrowDownToLine className="mx-auto mb-2 h-8 w-8" />
            لا توجد فواتير تسليم جديدة موجهة إلى هذا المستودع.
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map(row => (
              <div key={row.id} className="rounded-lg border bg-slate-50/70 p-4">
                <div className="grid gap-3 text-sm md:grid-cols-4">
                  <div><span className="text-muted-foreground">رقم التسليم</span><strong className="mt-1 block">{row.sourceMemoNumber || row.memoNumber}</strong></div>
                  <div><span className="text-muted-foreground">المستودع المصدر</span><strong className="mt-1 block">{row.sourceWarehouseName}</strong></div>
                  <div><span className="text-muted-foreground">التاريخ</span><strong className="mt-1 block">{new Date(row.memoDate).toLocaleDateString("ar-SY")}</strong></div>
                  <div><span className="text-muted-foreground">عدد المواد</span><strong className="mt-1 block">{row.itemCount}</strong></div>
                </div>
                <div className="mt-3 grid gap-3 border-t pt-3 text-sm sm:grid-cols-3">
                  <div><span className="text-muted-foreground">رقم الفاتورة</span><strong className="mt-1 block">{row.invoiceNumber || "—"}</strong></div>
                  <div><span className="text-muted-foreground">تاريخ الفاتورة</span><strong className="mt-1 block">{row.invoiceDate ? new Date(row.invoiceDate).toLocaleDateString("ar-SY") : "—"}</strong></div>
                  <div><span className="text-muted-foreground">الرقم المالي</span><strong className="mt-1 block">{row.referenceNumber || "—"}</strong></div>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
                  <span className="text-xs text-muted-foreground">سيُسجّل المستودع المصدر في مذكرة الاستلام المرتبطة.</span>
                  <Button size="sm" onClick={() => importInvoice(row.id)} disabled={importMutation.isPending}>
                    {importMutation.isPending ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="ml-2 h-4 w-4" />}
                    استيراد كمذكرة استلام
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
