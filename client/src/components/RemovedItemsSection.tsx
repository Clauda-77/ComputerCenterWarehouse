import { useState } from "react";

export type RemovedItem = {
  materialId: number;
  name: string;
  quantity: number;
  condition: "منسق" | "تالف";
};

type Material = { id: number; code: string; name: string };

export default function RemovedItemsSection({ materials, items, onChange }: {
  materials: Material[];
  items: RemovedItem[];
  onChange: (items: RemovedItem[]) => void;
}) {
  const [enabled, setEnabled] = useState(false);
  const [search, setSearch] = useState("");
  const text = search.trim();
  const matches = text
    ? materials.filter(m => m.name.includes(text) || m.code.startsWith(text)).slice(0, 8)
    : [];
  const patch = (index: number, value: Partial<RemovedItem>) =>
    onChange(items.map((item, i) => (i === index ? { ...item, ...value } : item)));

  return (
    <div className="col-span-full rounded-md border border-[#b8ddeb] bg-white p-3 text-sm">
      <label className="flex items-center gap-2 font-bold text-[#07518e]">
        <input
          type="checkbox"
          checked={enabled || items.length > 0}
          onChange={e => {
            setEnabled(e.target.checked);
            if (!e.target.checked) onChange([]);
          }}
        />
        يوجد منسقات (مواد مشالة)
      </label>
      {(enabled || items.length > 0) && (
        <div className="mt-2 space-y-2">
          <input
            className="h-9 w-full rounded-md border px-2"
            placeholder="ابحث باسم المادة المشالة أو رمزها"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {matches.map(m => (
            <button
              type="button"
              key={m.id}
              className="block w-full rounded px-2 py-1 text-right hover:bg-sky-50"
              onClick={() => {
                onChange([...items, { materialId: m.id, name: m.name, quantity: 1, condition: "منسق" }]);
                setSearch("");
              }}
            >
              {m.code} — {m.name}
            </button>
          ))}
          {items.map((item, index) => (
            <div key={index} className="flex items-center gap-2">
              <span className="flex-1">{item.name}</span>
              <input
                type="number"
                min="1"
                step="1"
                onWheel={e => e.currentTarget.blur()}
                className="h-8 w-20 rounded border px-2"
                value={item.quantity}
                onChange={e => patch(index, { quantity: Math.trunc(Number(e.target.value)) })}
              />
              <select
                className="h-8 rounded border px-2"
                value={item.condition}
                onChange={e => patch(index, { condition: e.target.value as RemovedItem["condition"] })}
              >
                <option value="منسق">منسق</option>
                <option value="تالف">تالف</option>
              </select>
              <button type="button" className="text-red-600" onClick={() => onChange(items.filter((_, i) => i !== index))}>
                حذف
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
