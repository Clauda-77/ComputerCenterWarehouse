import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";

type Row = { materialId: number; name: string; quantity: number; notes?: string };

export default function InstallationImport() {
  const [memoId, setMemoId] = useState(0);
  const [rows, setRows] = useState<Row[]>([]);
  const utils = trpc.useUtils();
  const query = trpc.memoImports.installations.useQuery();
  const save = trpc.memoImports.importInstallation.useMutation();
  if (!query.data?.allowed) return null;

  const choose = (id: number) => {
    setMemoId(id);
    const memo = query.data.rows.find(row => row.id === id);
    setRows((memo?.items ?? []).map((item: { materialId: number; name: string; quantity: string; notes: string | null }) => ({
      materialId: item.materialId, name: item.name, quantity: Number(item.quantity), notes: item.notes === "منسق" || item.notes === "تالف" ? item.notes : undefined,
    })));
  };
  const patch = (index: number, value: Partial<Row>) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, ...value } : row)));

  const submit = async () => {
    try {
      await save.mutateAsync({ sourceMemoId: memoId, items: rows.filter(row => row.quantity > 0) });
      toast.success("تم إدخال المواد المنسقة.");
      choose(0);
      await Promise.all([query.refetch(), utils.memos.list.invalidate(), utils.entities.overview.invalidate()]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر الاستيراد.");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button type="button" variant="outline">
          استيراد من محضر تركيب
          {query.data.total > 0 && (
            <Badge className="mr-2 min-w-6 justify-center rounded-full bg-[#d9442f] px-1.5 text-white">
              {query.data.total}
            </Badge>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader><DialogTitle>استيراد المنسقات من محضر تركيب وتنسيق</DialogTitle></DialogHeader>
        <select className="h-9 rounded-md border px-2" value={memoId} onChange={e => choose(Number(e.target.value))}>
          <option value={0}>اختر المحضر</option>
          {query.data.rows.map(memo => (
            <option key={memo.id} value={memo.id}>
              {`${memo.warehouseName} — رقم ${memo.memoNumber} — ${new Date(memo.memoDate).toLocaleDateString("en-GB")} — ${memo.items.length} مادة، ${memo.items.reduce((sum: number, item: { quantity: string }) => sum + Number(item.quantity), 0)} وحدة`}
            </option>
          ))}
        </select>
        {rows.map((row, index) => (
          <div key={index} className="flex items-center gap-2">
            <input className="h-9 flex-1 rounded border px-2" value={row.name} onChange={e => patch(index, { name: e.target.value })} />
            <span className="text-sm text-muted-foreground">منسقة</span>
            <input type="number" min="0" step="1" inputMode="numeric" className="h-9 w-24 rounded border px-2" value={row.quantity} onWheel={e => e.currentTarget.blur()} onKeyDown={e => { if ([".", ",", "e", "E", "-", "+"].includes(e.key)) e.preventDefault(); }} onChange={e => patch(index, { quantity: Math.trunc(Number(e.target.value)) })} />
          </div>
        ))}
        <Button disabled={!rows.some(row => row.quantity > 0) || save.isPending} onClick={submit}>
          إدخال إلى مستودع المنسقات
        </Button>
      </DialogContent>
    </Dialog>
  );
}
