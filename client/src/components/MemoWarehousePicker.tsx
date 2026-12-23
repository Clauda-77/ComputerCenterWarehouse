import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type WarehouseOption = {
  id: number;
  name: string;
  code?: string | null;
};

export function MemoWarehousePicker({
  value,
  onChange,
  warehouses,
  placeholder = "ابحث عن المستودع",
}: {
  value: string;
  onChange: (value: string) => void;
  warehouses: WarehouseOption[];
  placeholder?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = warehouses.find(warehouse => String(warehouse.id) === value);
  const filtered = useMemo(() => {
    const needle = search.trim().toLocaleLowerCase("ar");
    return warehouses.filter(warehouse => {
      const name = warehouse.name.toLocaleLowerCase("ar");
      const code = String(warehouse.code ?? "").toLocaleLowerCase("ar");
      return !needle || name.includes(needle) || code.includes(needle);
    });
  }, [search, warehouses]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", closeOutside);
    return () => window.removeEventListener("mousedown", closeOutside);
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <div className="relative">
        <Search className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <Input
          role="combobox"
          aria-expanded={open}
          aria-controls="memo-warehouse-options"
          aria-autocomplete="list"
          value={open ? search : selected?.name ?? ""}
          placeholder={placeholder}
          autoComplete="off"
          className="h-8 border-[#b8ddeb] pr-8"
          onFocus={() => {
            setSearch(selected?.name ?? "");
            setOpen(true);
          }}
          onChange={event => {
            setSearch(event.target.value);
            onChange("");
            setOpen(true);
          }}
          onKeyDown={event => {
            if (event.key === "Escape") setOpen(false);
          }}
        />
      </div>
      {open && (
        <div
          id="memo-warehouse-options"
          role="listbox"
          className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-md border bg-white p-1 shadow-lg"
        >
          {filtered.length ? filtered.map(warehouse => (
            <button
              key={warehouse.id}
              type="button"
              role="option"
              aria-selected={String(warehouse.id) === value}
              className="flex w-full items-center justify-between rounded px-2.5 py-2 text-right text-sm hover:bg-slate-100 focus:bg-slate-100 focus:outline-none"
              onClick={() => {
                onChange(String(warehouse.id));
                setSearch("");
                setOpen(false);
              }}
            >
              <span>{warehouse.name}</span>
              {warehouse.code && <span className="mr-3 text-xs text-slate-500">{warehouse.code}</span>}
            </button>
          )) : (
            <p className="px-2.5 py-2 text-sm text-slate-500">لا يوجد مستودع مطابق للبحث.</p>
          )}
        </div>
      )}
    </div>
  );
}
