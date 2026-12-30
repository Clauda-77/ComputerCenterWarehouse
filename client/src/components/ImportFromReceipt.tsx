// import { useState } from "react";
// import { toast } from "sonner";
// import { trpc } from "@/lib/trpc";

// type Item = { materialId: number; quantity: string; notes: string | null; name: string; unit: string; code: string };

// type Header = {
//   partyId: number | null;
//   memoDate: Date | string;
//   folderNumber: string | null;
//   orderNumber: string | null;
//   orderDate: Date | string | null;
//   invoiceNumber: string | null;
//   invoiceDate: Date | string | null;
//   referenceNumber: string | null;
// };

// export default function ImportFromReceipt({ warehouseId, onImport }: {
//   warehouseId: number;
//   onImport: (items: Item[], header: Header) => void;
// }) {
//   const [selected, setSelected] = useState("");
//   const utils = trpc.useUtils();
//   const receipts = trpc.memoImports.receipts.useQuery({ warehouseId }, { enabled: warehouseId > 0 });

//   const load = async () => {
//     try {
//       const memo = await utils.memoImports.receiptItems.fetch({ warehouseId, memoId: Number(selected) });
//       onImport(memo.items, memo.header);
//     } catch (error) {
//       toast.error(error instanceof Error ? error.message : "تعذر الاستيراد.");
//     }
//   };

//   return (
//     <div className="flex shrink-0 items-center gap-2 text-sm">
//       <span className="font-bold text-[#07518e]">استيراد من مذكرة استلام</span>
//       <select className="h-9 flex-1 rounded-md border bg-white px-2" value={selected} onChange={e => setSelected(e.target.value)}>
//         <option value="">اختر المذكرة</option>
//         {(receipts.data ?? []).map(memo => (
//           <option key={memo.id} value={memo.id}>
//             {`رقم ${memo.memoNumber} — ${new Date(memo.memoDate).toLocaleDateString("en-GB")}`}
//           </option>
//         ))}
//       </select>
//       <button type="button" disabled={!selected} onClick={load} className="h-9 rounded-md bg-[#07518e] px-4 font-bold text-white disabled:opacity-50">
//         استيراد
//       </button>
//     </div>
//   );
// }



import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

type Item = { materialId: number; quantity: string; notes: string | null; name: string; unit: string; code: string };

type Header = {
  partyId: number | null;
  memoDate: Date | string;
  folderNumber: string | null;
  orderNumber: string | null;
  orderDate: Date | string | null;
  invoiceNumber: string | null;
  invoiceDate: Date | string | null;
  referenceNumber: string | null;
};

export default function ImportFromReceipt({ warehouseId, onImport }: {
  warehouseId: number;
  onImport: (items: Item[], header: Header) => void;
}) {
  const [selected, setSelected] = useState("");
  const utils = trpc.useUtils();
  const receipts = trpc.memoImports.receipts.useQuery({ warehouseId }, { enabled: warehouseId > 0 });

  const load = async () => {
    try {
      const memo = await utils.memoImports.receiptItems.fetch({ warehouseId, memoId: Number(selected) });
      onImport(memo.items, memo.header);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "تعذر الاستيراد.");
    }
  };

  return (
    <div className="flex shrink-0 items-center gap-2 text-sm">
      <span className="font-bold text-[#07518e]">استيراد من مذكرة استلام</span>
      <select className="h-9 flex-1 rounded-md border bg-white px-2" value={selected} onChange={e => setSelected(e.target.value)}>
        <option value="">اختر المذكرة</option>
        {(receipts.data ?? []).map(memo => (
          <option key={memo.id} value={memo.id}>
            {`مذكرة استلام رقم ${memo.memoNumber} — ${
              memo.partyName ? `من الجهة ${memo.partyName}`
              : memo.sourceWarehouseName ? `من ${memo.sourceWarehouseName}`
              : "بدون جهة"
            } — بتاريخ ${new Date(memo.memoDate).toLocaleDateString("en-GB")}`}
          </option>
        ))}
      </select>
      <button type="button" disabled={!selected} onClick={load} className="h-9 rounded-md bg-[#07518e] px-4 font-bold text-white disabled:opacity-50">
        استيراد
      </button>
    </div>
  );
}
