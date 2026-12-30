// // import { Badge } from "@/components/ui/badge";
// // import { Button } from "@/components/ui/button";
// // import { Card, CardContent } from "@/components/ui/card";
// // import {
// //   Dialog,
// //   DialogContent,
// //   DialogDescription,
// //   DialogHeader,
// //   DialogTitle,
// // } from "@/components/ui/dialog";
// // import { Input } from "@/components/ui/input";
// // import { Label } from "@/components/ui/label";
// // import { MemoPartyPicker } from "@/components/MemoPartyPicker";
// // import { MemoWarehousePicker } from "@/components/MemoWarehousePicker";
// // import { MemoQuickMaterialDialog } from "@/components/MemoQuickMaterialDialog";
// // import IncomingTransferImport from "@/components/IncomingTransferImport";
// // import { useAuth } from "@/_core/hooks/useAuth";
// // import { displayCode } from "@/lib/displayCode";
// // import { displayMemoNumber } from "@/lib/memoNumber";
// // import { trpc } from "@/lib/trpc";
// // import {
// //   ArrowDownToLine,
// //   ArrowUpFromLine,
// //   CheckCircle2,
// //   ClipboardCheck,
// //   FilePlus2,
// //   FileText,
// //   PackageSearch,
// //   Pencil,
// //   Plus,
// //   Printer,
// //   Search,
// //   Send,
// //   ShieldCheck,
// //   Trash2,
// //   X,
// // } from "lucide-react";
// // import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
// // import { useLocation } from "wouter";
// // import { toast } from "sonner";
// // import {
// //   classifyMemo,
// //   memoClassificationDescription,
// //   memoClassificationHasPrice,
// //   memoClassificationLabel,
// //   type MemoClassification,
// // } from "@shared/memoClassification";
// // import { filterMaterials } from "@shared/materialSearch";
// // import { filterMemos } from "@shared/memoSearch";
// // import { canEditMemo } from "@shared/memoEditWindow";
// // import {
// //   MEMO_PRINT_ROWS_PER_PAGE,
// //   MEMOS_PER_FOLDER,
// // } from "@shared/memoSerial";

// // const statusLabel = {
// //   draft: "مسودة",
// //   pending_review: "بانتظار المراجعة",
// //   approved: "منفذة",
// //   rejected: "مرفوضة",
// //   cancelled: "ملغاة",
// // } as const;
// // type Line = {
// //   materialId: string;
// //   quantity: string;
// //   unitPrice: string;
// //   materialName?: string;
// //   materialUnit?: string;
// //   materialCode?: string;
// //   materialNotes?: string;
// // };
// // const emptyLine = (): Line => ({
// //   materialId: "",
// //   quantity: "1",
// //   unitPrice: "",
// // });

// // export default function MemosPage({
// //   kind,
// //   mode = "standard",
// //   inboundMode = "receipt",
// // }: {
// //   kind: "inbound" | "outbound";
// //   mode?: "standard" | "transfer";
// //   inboundMode?: "receipt" | "entry";
// // }) {
// //   const inbound = kind === "inbound";
// //   const inboundEntry = inbound && inboundMode === "entry";
// //   const entryClassification: "new_receipt" | "returned_old" = inboundEntry
// //     ? "returned_old"
// //     : "new_receipt";
// //   const setEntryClassification = (_value?: "new_receipt" | "returned_old") =>
// //     toast.info(
// //       "نوع هذه المذكرة محدد من خيار القائمة: الاستلام للمواد الجديدة والإدخال للمواد المُعادة."
// //     );
// //   const transferMode = mode === "transfer";
// //   const accent = inbound ? "#0071ba" : "#d9442f";
// //   const Icon = inbound ? ArrowDownToLine : ArrowUpFromLine;
// //   const { isAuthenticated, user } = useAuth();
// //   const [, setLocation] = useLocation();
// //   const isDevelopment = import.meta.env.DEV;
// //   const [open, setOpen] = useState(false);
// //   const [pickerLine, setPickerLine] = useState<number | null>(null);
// //   const [quickMaterialOpen, setQuickMaterialOpen] = useState(false);
// //   const [pendingMaterialName, setPendingMaterialName] = useState<string | null>(
// //     null
// //   );
// //   const materialSearchEnterRef = useRef(false);
// //   const [materialSearch, setMaterialSearch] = useState("");
// //   const [showAllMaterials, setShowAllMaterials] = useState(false);
// //   const [memoGeneralSearch, setMemoGeneralSearch] = useState("");
// //   const [memoFinancialSearch, setMemoFinancialSearch] = useState("");
// //   const [memoSerialSearch, setMemoSerialSearch] = useState("");
// //   const [editTargetId, setEditTargetId] = useState<number | null>(null);
// //   const [memoNumber, setMemoNumber] = useState("");
// //   const [memoDate, setMemoDate] = useState(() =>
// //     new Date().toISOString().slice(0, 10)
// //   );
// //   const [warehouseId, setWarehouseId] = useState("");
// //   const [partyId, setPartyId] = useState("");
// //   const [recipientMode, setRecipientMode] = useState<"party" | "warehouse">("party");
// //   const [destinationWarehouseId, setDestinationWarehouseId] = useState("");
// //   const [folderNumber, setFolderNumber] = useState("");
// //   const [orderNumber, setOrderNumber] = useState("");
// //   const [orderDate, setOrderDate] = useState("");
// //   const [invoiceNumber, setInvoiceNumber] = useState("");
// //   const [invoiceDate, setInvoiceDate] = useState("");
// //   const [referenceNumber, setReferenceNumber] = useState("");
// //   const [outboundClassification, setOutboundClassification] = useState<
// //     "adjustment" | "transfer"
// //   >(() => (mode === "transfer" ? "transfer" : "adjustment"));
// //   const draftClassification: MemoClassification = inbound
// //     ? inboundEntry
// //       ? "return"
// //       : "purchase"
// //     : transferMode
// //       ? "transfer"
// //       : outboundClassification;
// //   const automaticSerialNumber = true;
// //   const previousAutomaticSerialMode = useRef(automaticSerialNumber);
// //   const [memoNotes, setMemoNotes] = useState("");
// //   const [lines, setLines] = useState<Line[]>([emptyLine()]);
// //   const usePreview = isDevelopment && !isAuthenticated;
// //   // تشغيل المشروع محلياً لا يمنح صلاحية تغيير المستودع؛ المدير فقط يستطيع ذلك.
// //   const canChooseWarehouse = user?.role === "admin";
// //   const sessionWarehouseId =
// //     (user as (typeof user & { warehouseId?: number | null }) | null)
// //       ?.warehouseId ?? null;
// //   const assignedWarehouses = trpc.auth.assignedWarehouses.useQuery(undefined, {
// //     enabled: isAuthenticated && !canChooseWarehouse,
// //   });
// //   const assignedWarehouseId =
// //     sessionWarehouseId ??
// //     (assignedWarehouses.data?.length === 1
// //       ? assignedWarehouses.data[0].id
// //       : null);
// //   useEffect(() => {
// //     if (!open || editTargetId !== null || canChooseWarehouse) return;
// //     if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
// //   }, [assignedWarehouseId, canChooseWarehouse, editTargetId, open]);
// //   const live = trpc.memos.list.useQuery(
// //     { type: kind },
// //     { enabled: isAuthenticated }
// //   );
// //   const preview = trpc.memos.previewList.useQuery(
// //     { type: kind },
// //     { enabled: usePreview }
// //   );
// //   const entityLive = trpc.entities.overview.useQuery(undefined, {
// //     enabled: isAuthenticated,
// //   });
// //   const entityPreview = trpc.entities.previewOverview.useQuery(undefined, {
// //     enabled: usePreview,
// //   });
// //   const transferDestinationsLive = trpc.entities.transferDestinations.useQuery(undefined, {
// //     enabled: isAuthenticated && kind === "outbound",
// //   });
// //   const transferDestinationsPreview = trpc.entities.previewTransferDestinations.useQuery(undefined, {
// //     enabled: usePreview && kind === "outbound",
// //   });
// //   const nextMemoIdLive = trpc.memos.nextMemoId.useQuery(undefined, {
// //     enabled: isAuthenticated,
// //   });
// //   const nextMemoIdPreview = trpc.memos.previewNextMemoId.useQuery(undefined, {
// //     enabled: usePreview,
// //   });
// //   const nextSerialLive = trpc.memos.nextSerialNumber.useQuery(
// //     { type: kind, classification: draftClassification, folderNumber },
// //     {
// //       enabled:
// //         isAuthenticated && automaticSerialNumber && Boolean(folderNumber.trim()),
// //     }
// //   );
// //   const nextSerialPreview = trpc.memos.previewNextSerialNumber.useQuery(
// //     { type: kind, classification: draftClassification, folderNumber },
// //     {
// //       enabled:
// //         usePreview && automaticSerialNumber && Boolean(folderNumber.trim()),
// //     }
// //   );
// //   const materialsLive = trpc.materials.list.useQuery(
// //     {
// //       search: materialSearch,
// //       warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
// //     },
// //     { enabled: isAuthenticated }
// //   );
// //   const materialsPreview = trpc.materials.previewList.useQuery(
// //     {
// //       search: materialSearch,
// //       warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
// //     },
// //     { enabled: usePreview }
// //   );
// //   const editLive = trpc.memos.details.useQuery(
// //     { id: editTargetId ?? 1 },
// //     { enabled: editTargetId !== null && isAuthenticated }
// //   );
// //   const editPreview = trpc.memos.previewDetails.useQuery(
// //     { id: editTargetId ?? 1 },
// //     { enabled: editTargetId !== null && usePreview }
// //   );
// //   const editQuery = usePreview ? editPreview : editLive;
// //   const rows = (usePreview ? preview.data : live.data) ?? [];
// //   const entities = usePreview ? entityPreview.data : entityLive.data;
// //   const transferDestinations = usePreview
// //     ? transferDestinationsPreview.data
// //     : transferDestinationsLive.data;
// //   const nextMemoId = usePreview ? nextMemoIdPreview.data : nextMemoIdLive.data;
// //   const nextSerialNumber = usePreview
// //     ? nextSerialPreview.data
// //     : nextSerialLive.data;
// //   const loadedMaterials =
// //     (usePreview ? materialsPreview.data : materialsLive.data) ?? [];
// //   const selectedMaterialCache = lines
// //     .filter(line => line.materialId && line.materialName)
// //     .map(line => ({
// //       id: Number(line.materialId),
// //       code: line.materialCode ?? "",
// //       name: line.materialName ?? "",
// //       description: line.materialNotes ?? null,
// //       unit: line.materialUnit ?? "",
// //       barcode: null,
// //       minimumStock: "0",
// //       isActive: true,
// //       currentQuantity: "0",
// //     }));
// //   const materials = [
// //     ...loadedMaterials,
// //     ...selectedMaterialCache.filter(
// //       material =>
// //         !loadedMaterials.some(
// //           loadedMaterial => loadedMaterial.id === material.id
// //         )
// //     ),
// //   ];
// //   const filteredMaterials = useMemo(
// //     () => filterMaterials(materials, { general: materialSearch }),
// //     [materials, materialSearch]
// //   );
// //   const selectableMaterials = useMemo(
// //     () =>
// //       inbound || showAllMaterials
// //         ? filteredMaterials
// //         : filteredMaterials.filter(
// //             material =>
// //               Number(material.currentQuantity ?? 0) > 0 ||
// //               lines.some(line => Number(line.materialId) === material.id)
// //           ),
// //     [filteredMaterials, inbound, lines, showAllMaterials]
// //   );
// //   const stockErrors = useMemo(() => {
// //     if (inbound) return [] as Array<{ index: number; message: string }>;
// //     const requestedByMaterial = new Map<number, number>();
// //     lines.forEach(line => {
// //       const materialId = Number(line.materialId);
// //       const quantity = Number(line.quantity.replace(",", "."));
// //       if (materialId > 0 && Number.isFinite(quantity) && quantity > 0) {
// //         requestedByMaterial.set(
// //           materialId,
// //           (requestedByMaterial.get(materialId) ?? 0) + quantity
// //         );
// //       }
// //     });
// //     return lines.flatMap((line, index) => {
// //       const materialId = Number(line.materialId);
// //       if (!materialId) return [];
// //       const material = materials.find(item => item.id === materialId);
// //       const available = Number(material?.currentQuantity ?? 0);
// //       const requested = requestedByMaterial.get(materialId) ?? 0;
// //       if (available <= 0)
// //         return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» لا يوجد لها رصيد في المستودع المحدد.` }];
// //       if (requested > available)
// //         return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» رصيدها المتاح ${available}، وإجمالي المطلوب ${requested}.` }];
// //       return [];
// //     });
// //   }, [inbound, lines, materials]);
// //   const stockErrorByLine = new Map(
// //     stockErrors.map(error => [error.index, error.message])
// //   );
// //   const materialQueryIsFetching = usePreview
// //     ? materialsPreview.isFetching
// //     : materialsLive.isFetching;
// //   const memoRows = useMemo(() => {
// //     const wantedClassification = inbound
// //       ? inboundEntry
// //         ? "return"
// //         : "purchase"
// //       : transferMode
// //         ? "transfer"
// //         : "adjustment";
// //     const scopedRows = rows.filter(
// //       memo =>
// //         (memo.classification ??
// //           classifyMemo({ type: memo.type, notes: memo.notes })) ===
// //         wantedClassification
// //     );
// //     return filterMemos(scopedRows, {
// //       general: memoGeneralSearch,
// //       financialNumber: memoFinancialSearch,
// //       serialNumber: memoSerialSearch,
// //     });
// //   }, [
// //     inbound,
// //     inboundEntry,
// //     memoFinancialSearch,
// //     memoGeneralSearch,
// //     memoSerialSearch,
// //     rows,
// //     transferMode,
// //   ]);
// //   const utils = trpc.useUtils();
// //   const canCreate =
// //     isAuthenticated &&
// //     ["data_entry", "warehouse_keeper", "admin"].includes(user?.role ?? "user");
// //   const canCreateParty =
// //     isAuthenticated &&
// //     ["data_entry", "warehouse_keeper", "reviewer", "admin"].includes(
// //       user?.role ?? "user"
// //     );
// //   const canCreateMaterial = isAuthenticated && user?.role === "admin";
// //   const memoListPath = inbound
// //     ? inboundEntry
// //       ? "/entry"
// //       : "/inbound"
// //     : transferMode
// //       ? "/transfer"
// //       : "/outbound";
// //   const clearForm = () => {
// //     setMemoNumber("");
// //     setWarehouseId(
// //       !canChooseWarehouse && assignedWarehouseId
// //         ? String(assignedWarehouseId)
// //         : ""
// //     );
// //     setPartyId("");
// //     setRecipientMode("party");
// //     setDestinationWarehouseId("");
// //     setFolderNumber("");
// //     setOrderNumber("");
// //     setOrderDate("");
// //     setInvoiceNumber("");
// //     setInvoiceDate("");
// //     setReferenceNumber("");
// //     setOutboundClassification("adjustment");
// //     setMemoNotes("");
// //     setMaterialSearch("");
// //     setMemoGeneralSearch("");
// //     setMemoFinancialSearch("");
// //     setMemoSerialSearch("");
// //     setShowAllMaterials(false);
// //     setLines([emptyLine()]);
// //   };
// //   useEffect(() => {
// //     if (!canCreate) return;
// //     const params = new URLSearchParams(window.location.search);
// //     const createNew = params.get("newMemo") === "1";
// //     const editId = params.get("editMemo");
// //     if (!createNew && editId === null) return;

// //     if (createNew) {
// //       setEditTargetId(null);
// //       clearForm();
// //       setOpen(true);
// //     } else {
// //       const parsedEditId = Number(editId);
// //       if (!Number.isInteger(parsedEditId) || parsedEditId < 0) return;
// //       setEditTargetId(parsedEditId);
// //       setOpen(true);
// //     }
// //     window.history.replaceState(
// //       window.history.state,
// //       "",
// //       window.location.pathname
// //     );
// //   }, [canCreate]);
// //   const closeEditor = () => {
// //     const currentEditId = editTargetId;
// //     setOpen(false);
// //     setEditTargetId(null);
// //     clearForm();
// //     setLocation(
// //       currentEditId !== null ? `/memos/${currentEditId}` : memoListPath
// //     );
// //   };
// //   const createMutation = trpc.memos.create.useMutation({
// //     onSuccess: async result => {
// //       setOpen(false);
// //       clearForm();
// //       await utils.memos.list.invalidate({ type: kind });
// //       await utils.memos.nextSerialNumber.invalidate();
// //       await utils.memos.previewNextSerialNumber.invalidate();
// //       await utils.memos.nextMemoId.invalidate();
// //       await utils.memos.previewNextMemoId.invalidate();
// //       toast.success("تم إنشاء المذكرة وترحيل حركتها إلى المخزون بنجاح.");
// //       setLocation(`/memos/${result.id}`);
// //     },
// //     onError: error => toast.error(error.message || "تعذر إنشاء المذكرة."),
// //   });
// //   const updateMutation = trpc.memos.update.useMutation({
// //     onSuccess: async () => {
// //       const updatedId = editTargetId;
// //       setOpen(false);
// //       setEditTargetId(null);
// //       clearForm();
// //       await utils.memos.list.invalidate({ type: kind });
// //       if (updatedId !== null) {
// //         await Promise.all([
// //           utils.memos.details.invalidate({ id: updatedId }),
// //           utils.memos.previewDetails.invalidate({ id: updatedId }),
// //         ]);
// //       }
// //       toast.success("تم تعديل المذكرة وتحديث المعاينة.");
// //       if (updatedId !== null) setLocation(`/memos/${updatedId}`);
// //       else setLocation(memoListPath);
// //     },
// //     onError: error => toast.error(error.message || "تعذر تعديل المذكرة."),
// //   });
// //   const updateLine = (index: number, update: Partial<Line>) =>
// //     setLines(current =>
// //       current.map((line, row) =>
// //         row === index ? { ...line, ...update } : line
// //       )
// //     );
// //   const selectMaterial = (id: number) => {
// //     const selectedMaterial = materials.find(material => material.id === id);
// //     const selectedMaterialDetails = selectedMaterial
// //       ? {
// //           materialId: String(id),
// //           materialName: selectedMaterial.name,
// //           materialUnit: selectedMaterial.unit,
// //           materialCode: selectedMaterial.code,
// //           materialNotes: selectedMaterial.description ?? "",
// //         }
// //       : { materialId: String(id) };
// //     setLines(current => {
// //       const requestedLine =
// //         pickerLine !== null && !current[pickerLine]?.materialId
// //           ? pickerLine
// //           : -1;
// //       const emptyLineIndex = current.findIndex(line => !line.materialId);
// //       const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
// //       if (targetLine >= 0)
// //         return current.map((line, index) =>
// //           index === targetLine ? { ...line, ...selectedMaterialDetails } : line
// //         );
// //       return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
// //     });
// //     setPickerLine(null);
// //     setMaterialSearch("");
// //   };
// //   const addCreatedMaterial = (material: {
// //     id: number;
// //     code: string;
// //     name: string;
// //     unit: string;
// //   }) => {
// //     const selectedMaterialDetails = {
// //       materialId: String(material.id),
// //       materialName: material.name,
// //       materialUnit: material.unit,
// //       materialCode: material.code,
// //       materialNotes: "",
// //     };
// //     setLines(current => {
// //       const requestedLine =
// //         pickerLine !== null && !current[pickerLine]?.materialId
// //           ? pickerLine
// //           : -1;
// //       const emptyLineIndex = current.findIndex(line => !line.materialId);
// //       const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
// //       if (targetLine >= 0)
// //         return current.map((line, index) =>
// //           index === targetLine ? { ...line, ...selectedMaterialDetails } : line
// //         );
// //       return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
// //     });
// //     setPickerLine(null);
// //     setMaterialSearch("");
// //   };
// //   const openQuickMaterial = () => {
// //     if (!canCreateMaterial) {
// //       toast.error("لا تملك صلاحية إضافة مادة جديدة.");
// //       return;
// //     }
// //     setQuickMaterialOpen(true);
// //   };
// //   const requestQuickMaterial = (name: string) => {
// //     const normalizedName = name.trim();
// //     if (!normalizedName) return;
// //     materialSearchEnterRef.current = true;
// //     setMaterialSearch(normalizedName);
// //     const matchingMaterials = filterMaterials(materials, {
// //       general: normalizedName,
// //     });
// //     if (matchingMaterials.length > 0) return;
// //     openQuickMaterial();
// //   };
// //   const priceAllowed = memoClassificationHasPrice(draftClassification);
// //   const hasFinancialNumber =
// //     (inbound && !inboundEntry) ||
// //     (!inbound && draftClassification === "transfer");
// //   useEffect(() => {
// //     const memo = editQuery.data;
// //     if (editTargetId === null || !memo) return;
// //     if (!inbound && !transferMode)
// //       setOutboundClassification(
// //         memo.classification === "transfer" ? "transfer" : "adjustment"
// //       );
// //     setMemoNumber(memo.memoNumber);
// //     setWarehouseId(String(memo.warehouseId ?? ""));
// //     setPartyId(memo.partyId ? String(memo.partyId) : "");
// //     setDestinationWarehouseId(memo.destinationWarehouseId ? String(memo.destinationWarehouseId) : "");
// //     setRecipientMode(memo.destinationWarehouseId ? "warehouse" : "party");
// //     setMemoDate(new Date(memo.memoDate).toISOString().slice(0, 10));
// //     setFolderNumber(memo.folderNumber ?? "");
// //     setOrderNumber(memo.orderNumber ?? "");
// //     setOrderDate(
// //       memo.orderDate ? new Date(memo.orderDate).toISOString().slice(0, 10) : ""
// //     );
// //     setInvoiceNumber(memo.invoiceNumber ?? "");
// //     setInvoiceDate(
// //       memo.invoiceDate
// //         ? new Date(memo.invoiceDate).toISOString().slice(0, 10)
// //         : ""
// //     );
// //     setReferenceNumber(memo.referenceNumber ?? "");
// //     // setMemoNotes(memo.notes ?? "");
// //     setMemoNotes("");

// //     setLines(
// //       memo.items.map(item => ({
// //         materialId: String(item.materialId),
// //         quantity: String(Number(item.quantity)),
// //         unitPrice: item.unitPrice ? String(item.unitPrice) : "",
// //         materialName: item.name,
// //         materialUnit: item.unit,
// //         materialCode: item.code,
// //         materialNotes: item.notes ?? "",
// //       }))
// //     );
// //   }, [editQuery.data, editTargetId, inbound, transferMode]);
// //   useEffect(() => {
// //     if (!priceAllowed)
// //       setLines(current =>
// //         current.some(line => line.unitPrice)
// //           ? current.map(line => ({ ...line, unitPrice: "" }))
// //           : current
// //       );
// //   }, [priceAllowed]);
// //   useEffect(() => {
// //     if (!open) return;
// //     if (!canChooseWarehouse) {
// //       if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
// //       return;
// //     }
// //     const currentWarehouse =
// //       entities?.warehouses.find(warehouse =>
// //         warehouse.name.trim().includes("المستودع المركزي")
// //       ) ??
// //       entities?.warehouses.find(warehouse =>
// //         warehouse.name.trim().includes("مركز الحاسب")
// //       ) ??
// //       entities?.warehouses.find(
// //         warehouse => warehouse.isActive && warehouse.kind === "central"
// //       ) ??
// //       entities?.warehouses.find(warehouse => warehouse.isActive);
// //     if (currentWarehouse)
// //       setWarehouseId(current => current || String(currentWarehouse.id));
// //   }, [
// //     assignedWarehouseId,
// //     canChooseWarehouse,
// //     entities?.warehouses,
// //     open,
// //   ]);
// //   useEffect(() => {
// //     if (!open || editTargetId !== null) return;
// //     if (automaticSerialNumber)
// //       setMemoNumber(
// //         nextSerialNumber && Number(nextSerialNumber) <= MEMOS_PER_FOLDER
// //           ? nextSerialNumber
// //           : ""
// //       );
// //     else if (previousAutomaticSerialMode.current) setMemoNumber("");
// //     previousAutomaticSerialMode.current = automaticSerialNumber;
// //   }, [automaticSerialNumber, editTargetId, nextSerialNumber, open]);
// //   const submit = (event: FormEvent<HTMLFormElement>) => {
// //     event.preventDefault();
// //     if (materialSearchEnterRef.current) {
// //       materialSearchEnterRef.current = false;
// //       return;
// //     }
// //     const invalidQuantity = lines.some(
// //       line =>
// //         line.materialId &&
// //         (!/^\d+(?:[.,]\d+)?$/.test(line.quantity.trim()) ||
// //           Number(line.quantity.replace(",", ".")) <= 0)
// //     );
// //     if (invalidQuantity) {
// //       toast.error("أدخل كمية موجبة صحيحة أو عشرية مثل 1 أو 3.5.");
// //       return;
// //     }
// //     if (stockErrors.length > 0) {
// //       toast.error(stockErrors[0].message);
// //       return;
// //     }
// //     const items = lines
// //       .map(line => ({
// //         materialId: Number(line.materialId),
// //         quantity: Number(line.quantity.replace(",", ".")),
// //         unitPrice:
// //           priceAllowed && line.unitPrice ? Number(line.unitPrice) : undefined,
// //         notes: line.materialNotes?.trim() || undefined,
// //       }))
// //       .filter(item => item.materialId > 0 && item.quantity > 0);
// //     const normalizedMemoNumber = memoNumber.trim();
// //     const normalizedFinancialNumber = referenceNumber.trim();
// //     if (!warehouseId || !normalizedMemoNumber || !folderNumber.trim()) {
// //       toast.error("أدخل الرقم التسلسلي ورقم المجلد واختر المستودع.");
// //       return;
// //     }
// //     if (
// //       automaticSerialNumber &&
// //       (!/^\d+$/.test(normalizedMemoNumber) ||
// //         Number(normalizedMemoNumber) < 1 ||
// //         Number(normalizedMemoNumber) > MEMOS_PER_FOLDER)
// //     ) {
// //       toast.error(`يجب أن يكون الرقم المتسلسل بين 1 و${MEMOS_PER_FOLDER}.`);
// //       return;
// //     }
// //     const requiredPageCount = Math.max(
// //       1,
// //       Math.ceil(items.length / MEMO_PRINT_ROWS_PER_PAGE)
// //     );
// //     if (
// //       Number(normalizedMemoNumber) + requiredPageCount - 1 >
// //       MEMOS_PER_FOLDER
// //     ) {
// //       toast.error(
// //         `المذكرة تحتاج إلى ${requiredPageCount} صفحات، ولا تكفي أرقام الصفحات المتبقية في هذا المجلد.`
// //       );
// //       return;
// //     }
// //     if (hasFinancialNumber && !normalizedFinancialNumber) {
// //       toast.error("أدخل الرقم المالي يدويًا.");
// //       return;
// //     }
// //     const duplicate = rows.find(
// //       memo =>
// //         !automaticSerialNumber &&
// //         memo.id !== editTargetId &&
// //         memo.memoNumber.trim() === normalizedMemoNumber
// //     );
// //     if (duplicate) {
// //       toast.error(
// //         `رقم المذكرة ${normalizedMemoNumber} موجود مسبقًا في السجل. استخدم زر المعاينة للسجل الموجود بدل إنشاء نسخة مكررة.`
// //       );
// //       return;
// //     }
// //     if (!items.length) {
// //       if (canCreateMaterial) openQuickMaterial();
// //       else toast.error("اختر مادة واحدة على الأقل مع كمية صحيحة.");
// //       return;
// //     }
// //     const warehouseRecipient =
// //       kind === "outbound" &&
// //       draftClassification === "transfer" &&
// //       recipientMode === "warehouse";
// //     if (warehouseRecipient && !destinationWarehouseId) {
// //       toast.error("اختر المستودع المستلم.");
// //       return;
// //     }
// //     const mutationInput = {
// //       type: kind,
// //       classification: draftClassification,
// //       memoNumber: normalizedMemoNumber,
// //       memoDate: new Date(`${memoDate}T00:00:00`),
// //       warehouseId: Number(warehouseId),
// //       partyId: !warehouseRecipient && partyId ? Number(partyId) : undefined,
// //       destinationWarehouseId: warehouseRecipient ? Number(destinationWarehouseId) : undefined,
// //       folderNumber: folderNumber.trim(),
// //       orderNumber: orderNumber || undefined,
// //       orderDate: orderDate ? new Date(`${orderDate}T00:00:00`) : undefined,
// //       invoiceNumber: hasFinancialNumber ? invoiceNumber.trim() || undefined : undefined,
// //       invoiceDate: hasFinancialNumber && invoiceDate
// //         ? new Date(`${invoiceDate}T00:00:00`)
// //         : undefined,
// //       referenceNumber: hasFinancialNumber ? normalizedFinancialNumber : undefined,
// //       notes: `${memoClassificationLabel(draftClassification)} — ${memoClassificationDescription(draftClassification)}${memoNotes.trim() ? ` — ${memoNotes.trim()}` : ""}`,
// //       items,
// //     };
// //     if (editTargetId !== null)
// //       updateMutation.mutate({ id: editTargetId, ...mutationInput });
// //     else createMutation.mutate(mutationInput);
// //   };
// //   const includeInvoiceFields = hasFinancialNumber;
// //   const fields = [
// //     ["الرقم المتسلسل", memoNumber, setMemoNumber, "text"],
// //     ...(hasFinancialNumber
// //       ? ([
// //           ["الرقم المالي", referenceNumber, setReferenceNumber, "text"],
// //         ] as const)
// //       : []),
// //     ["التاريخ", memoDate, setMemoDate, "date"],
// //     ["المستودع", warehouseId, setWarehouseId, "warehouse"],
// //     ["الجهة / المورد", partyId, setPartyId, "party"],
// //     ["رقم المجلد", folderNumber, setFolderNumber, "text"],
// //     ["رقم الطلب", orderNumber, setOrderNumber, "text"],
// //     ["تاريخ الطلب", orderDate, setOrderDate, "date"],
// //     ...(includeInvoiceFields
// //       ? ([
// //           ["رقم الفاتورة", invoiceNumber, setInvoiceNumber, "text"],
// //           ["تاريخ الفاتورة", invoiceDate, setInvoiceDate, "date"],
// //         ] as const)
// //       : []),
// //   ] as const;
// //   const allowedPartyTypes =
// //     inbound && !inboundEntry
// //       ? ["supplier", "both"]
// //       : ["recipient", "internal", "both"];
// //   const partyTypeLabel = (type: string) =>
// //     type === "supplier"
// //       ? "مورد / مسلم"
// //       : type === "recipient"
// //         ? "موظف / مستلم"
// //         : type === "internal"
// //           ? "موظف"
// //           : "مورد ومستلم";
// //   const activePickerLine = pickerLine ?? 0;
// //   if (false && open)
// //     return (
// //       <div className="memo-page mx-auto max-w-[1500px]" dir="rtl">
// //         <form
// //           className="flex min-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-xl border border-[#86cef0] bg-[#f7fdff] shadow-xl"
// //           onSubmit={submit}
// //         >
// //           <header className="legacy-hero-sky flex shrink-0 items-center justify-between border-b-4 border-[#e34b34] p-4 text-white">
// //             <div className="flex items-center gap-3">
// //               <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
// //                 <Icon className="h-5 w-5" />
// //               </span>
// //               <div>
// //                 <h1 className="text-xl font-extrabold">
// //                   {inbound
// //                     ? "مذكرة استلام"
// //                     : transferMode
// //                       ? "إنشاء محضر تركيب وتنسيق"
// //                       : "إنشاء مذكرة تسليم "}
// //                 </h1>
// //                 <p className="mt-1 text-xs text-white/85">
// //                   أدخل بيانات الرأس، ثم اختر الجهة والمواد قبل الحفظ.
// //                 </p>
// //               </div>
// //             </div>
// //             <Button
// //               type="button"
// //               variant="outline"
// //               onClick={() => setOpen(false)}
// //               className="border-white/65 bg-white/10 text-white hover:bg-white/20"
// //             >
// //               عودة إلى السجل
// //             </Button>
// //           </header>
// //           <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
// //             <section className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5">
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   رقم المذكرة
// //                 </Label>
// //                 <Input
// //                   value={nextMemoId ? String(nextMemoId) : "جار التوليد…"}
// //                   disabled
// //                   className="mt-1.5 h-9 border-[#b8ddeb] disabled:bg-slate-100 disabled:text-slate-800"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   الرقم المتسلسل
// //                 </Label>
// //                 <Input
// //                   required
// //                   value={memoNumber}
// //                   onChange={event => setMemoNumber(event.target.value)}
// //                   readOnly={automaticSerialNumber}
// //                   title={
// //                     automaticSerialNumber
// //                       ? "يُولّد تلقائياً حسب نوع المذكرة ورقم المجلد"
// //                       : "أدخل الرقم يدوياً لهذا النوع من المذكرات"
// //                   }
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //                 <p className="mt-1 text-[10px] text-[#4b7792]">
// //                   {automaticSerialNumber ? "تلقائي حسب رقم المجلد" : "إدخال يدوي"}
// //                 </p>
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">التاريخ</Label>
// //                 <Input
// //                   required
// //                   type="date"
// //                   value={memoDate}
// //                   onChange={event => setMemoDate(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">المستودع</Label>
// //                 <select
// //                   required
// //                   disabled={!canChooseWarehouse}
// //                   className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
// //                   value={warehouseId}
// //                   onChange={event => setWarehouseId(event.target.value)}
// //                 >
// //                   <option value="">اختر المستودع</option>
// //                   {entities?.warehouses.map(warehouse => (
// //                     <option key={warehouse.id} value={warehouse.id}>
// //                       {warehouse.name}
// //                     </option>
// //                   ))}
// //                 </select>
// //                 {!canChooseWarehouse && (
// //                   <p className="mt-1 text-[10px] text-[#4b7792]">
// //                     المستودع محدد حسب حسابك، وتغييره متاح للمدير فقط.
// //                   </p>
// //                 )}
// //                 {!canChooseWarehouse && (
// //                   <p className="mt-1 text-[10px] text-[#4b7792]">
// //                     المستودع محدد حسب إسناد حسابك، وتغييره متاح للمدير فقط.
// //                   </p>
// //                 )}
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <MemoPartyPicker
// //                   value={partyId}
// //                   onChange={setPartyId}
// //                   canCreate={canCreateParty}
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">رقم المجلد</Label>
// //                 <Input
// //                   value={folderNumber}
// //                   onChange={event => setFolderNumber(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">رقم الطلب</Label>
// //                 <Input
// //                   value={orderNumber}
// //                   onChange={event => setOrderNumber(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   تاريخ الطلب
// //                 </Label>
// //                 <Input
// //                   type="date"
// //                   value={orderDate}
// //                   onChange={event => setOrderDate(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   رقم الفاتورة
// //                 </Label>
// //                 <Input
// //                   value={invoiceNumber}
// //                   onChange={event => setInvoiceNumber(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   تاريخ الفاتورة
// //                 </Label>
// //                 <Input
// //                   type="date"
// //                   value={invoiceDate}
// //                   onChange={event => setInvoiceDate(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //               <div className="bg-white/95 p-2">
// //                 <Label className="text-[11px] text-[#4b7792]">
// //                   الرقم المالي
// //                 </Label>
// //                 <Input
// //                   value={referenceNumber}
// //                   onChange={event => setReferenceNumber(event.target.value)}
// //                   className="mt-1.5 h-9 border-[#b8ddeb]"
// //                 />
// //               </div>
// //             </section>
// //             <section className="grid min-h-[420px] flex-1 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
// //               <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
// //                 <div className="flex shrink-0 items-center justify-between gap-3 bg-[#eaf8fe] px-4 py-3">
// //                   <div>
// //                     <h2 className="font-extrabold text-[#07518e]">
// //                       مواد المذكرة
// //                     </h2>
// //                     <p className="mt-0.5 text-xs text-[#4b7792]">
// //                       تظهر كل مادة تضيفها كسطر مستقل.
// //                     </p>
// //                   </div>
// //                   <Button
// //                     type="button"
// //                     variant="outline"
// //                     size="sm"
// //                     onClick={() => {
// //                       setLines(current => [...current, emptyLine()]);
// //                       setPickerLine(lines.length);
// //                     }}
// //                   >
// //                     <Plus className="ml-1 h-4 w-4" />
// //                     إضافة مادة
// //                   </Button>
// //                 </div>
// //                 <div className="memo-items-scroll min-h-0 flex-1 overflow-auto">
// //                   <table
// //                     className={`w-full ${priceAllowed ? "min-w-[1000px]" : "min-w-[850px]"} text-right`}
// //                   >
// //                     <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
// //                       <tr>
// //                         <th className="px-3 py-2">تسلسل</th>
// //                         <th className="px-3 py-2">الرمز</th>
// //                         <th className="px-3 py-2">اسم المادة</th>
// //                         <th className="px-3 py-2">ملاحظات المادة</th>
// //                         <th className="px-3 py-2">الوحدة</th>
// //                         <th className="px-3 py-2">الكمية</th>
// //                         {priceAllowed && <th className="px-3 py-2">السعر</th>}
// //                         <th className="px-3 py-2">إجراء</th>
// //                       </tr>
// //                     </thead>
// //                     <tbody>
// //                       {lines.map((line, index) => {
// //                         const material = materials.find(
// //                           item => item.id === Number(line.materialId)
// //                         );
// //                         return (
// //                           <tr key={index} className="border-t border-[#d9eff9]">
// //                             <td className="px-3 py-2 text-sm">{index + 1}</td>
// //                             <td className="px-3 py-2 text-sm text-muted-foreground">
// //                               {displayCode(material?.code)}
// //                             </td>
// //                             <td className="px-3 py-2">
// //                               <Button
// //                                 type="button"
// //                                 variant="ghost"
// //                                 className="h-8 px-1 text-[#07518e]"
// //                                 onClick={() => setPickerLine(index)}
// //                               >
// //                                 <PackageSearch className="ml-1 h-4 w-4" />
// //                                 {material?.name || "اضغط لاختيار مادة"}
// //                               </Button>
// //                             </td>
// //                             <td className="min-w-[220px] px-3 py-2">
// //                               <Input
// //                                 className="h-8"
// //                                 value={
// //                                   line.materialNotes ??
// //                                   material?.description ??
// //                                   ""
// //                                 }
// //                                 onChange={event =>
// //                                   updateLine(index, {
// //                                     materialNotes: event.target.value,
// //                                   })
// //                                 }
// //                                 placeholder="أدخل ملاحظات المادة"
// //                               />
// //                             </td>
// //                             <td className="px-3 py-2 text-sm">
// //                               {material?.unit || ""}
// //                             </td>
// //                             <td className="px-3 py-2">
// //                               <Input
// //                                 required
// //                                 type="number"
// //                                 min="0.001"
// //                                 step="0.001"
// //                                 inputMode="decimal"
// //                                 className="h-8 w-28"
// //                                 value={line.quantity}
// //                                 onChange={event =>
// //                                   updateLine(index, {
// //                                     quantity: event.target.value,
// //                                   })
// //                                 }
// //                               />
// //                             </td>
// //                             {priceAllowed && (
// //                               <td className="px-3 py-2">
// //                                 <Input
// //                                   type="number"
// //                                   min="0"
// //                                   step="0.01"
// //                                   className="h-8 w-28"
// //                                   value={line.unitPrice}
// //                                   onChange={event =>
// //                                     updateLine(index, {
// //                                       unitPrice: event.target.value,
// //                                     })
// //                                   }
// //                                 />
// //                               </td>
// //                             )}
// //                             <td className="px-3 py-2">
// //                               {lines.length > 1 && (
// //                                 <Button
// //                                   type="button"
// //                                   variant="ghost"
// //                                   size="icon"
// //                                   onClick={() =>
// //                                     setLines(current =>
// //                                       current.filter((_, row) => row !== index)
// //                                     )
// //                                   }
// //                                 >
// //                                   <Trash2 className="h-4 w-4 text-destructive" />
// //                                 </Button>
// //                               )}
// //                             </td>
// //                           </tr>
// //                         );
// //                       })}
// //                     </tbody>
// //                   </table>
// //                 </div>
// //               </div>
// //               <aside className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]">
// //                 <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
// //                   <h2 className="font-extrabold text-[#07518e]">بحث المواد</h2>
// //                   <p className="mt-1 text-xs text-[#4b7792]">
// //                     إذا لم تظهر نتيجة، اضغط Enter لإضافة المادة الجديدة.
// //                   </p>
// //                   <div className="relative mt-3">
// //                     <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
// //                     <Input
// //                       autoFocus
// //                       className="h-9 pr-9"
// //                       value={materialSearch}
// //                       onChange={event => setMaterialSearch(event.target.value)}
// //                       onKeyDown={event => {
// //                         if (event.key === "Enter") {
// //                           event.preventDefault();
// //                           requestQuickMaterial(event.currentTarget.value);
// //                         }
// //                       }}
// //                       placeholder="بحث عام بالاسم أو الرمز"
// //                     />
// //                   </div>
// //                 </div>
// //                 <div className="min-h-0 flex-1 overflow-auto p-2">
// //                   {filteredMaterials.map(material => (
// //                     <button
// //                       key={material.id}
// //                       type="button"
// //                       onClick={() => selectMaterial(material.id)}
// //                       className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
// //                     >
// //                       <span className="truncate text-xs font-bold text-[#07518e]">
// //                         {material.name}
// //                       </span>
// //                       <span className="shrink-0 text-[11px] text-muted-foreground">
// //                         {displayCode(material.code)}
// //                       </span>
// //                     </button>
// //                   ))}
// //                   {materialSearch.trim() &&
// //                     !materialQueryIsFetching &&
// //                     filteredMaterials.length === 0 && (
// //                       <Button
// //                         type="button"
// //                         variant="outline"
// //                         onClick={openQuickMaterial}
// //                         className="mt-2 h-auto w-full whitespace-normal border-dashed border-[#86cef0] py-3 text-[#07518e]"
// //                       >
// //                         إضافة مادة جديدة باسم «{materialSearch.trim()}»
// //                       </Button>
// //                     )}
// //                 </div>
// //               </aside>
// //             </section>
// //             <footer className="flex shrink-0 justify-end gap-2">
// //               <Button type="button" variant="outline" onClick={closeEditor}>
// //                 إلغاء
// //               </Button>
// //               <Button
// //                 disabled={createMutation.isPending || updateMutation.isPending}
// //                 style={{ backgroundColor: accent }}
// //               >
// //                 {createMutation.isPending || updateMutation.isPending
// //                   ? "جار الحفظ…"
// //                   : editTargetId !== null
// //                     ? "حفظ التعديل"
// //                     : "إنشاء المذكرة"}
// //               </Button>
// //             </footer>
// //           </div>
// //         </form>
// //         <MemoQuickMaterialDialog
// //           open={quickMaterialOpen}
// //           onOpenChange={setQuickMaterialOpen}
// //           initialName={materialSearch}
// //           onMaterialCreated={addCreatedMaterial}
// //         />
// //       </div>
// //     );
// //   return (
// //     <div
// //       className="memo-page mx-auto max-w-[1480px] space-y-6"
// //       data-inbound-mode={inbound ? inboundMode : undefined}
// //       dir="rtl"
// //     >
// //       <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
// //         <div>
// //           <p className="text-sm font-semibold" style={{ color: accent }}>
// //             {inbound
// //               ? inboundEntry
// //                 ? "إدخال المواد المُعادة"
// //                 : "توريد واستلام"
// //               : transferMode
// //                 ? "محضر تركيب وتنسيق"
// //                 : "صرف وتسليم"}
// //           </p>
// //           <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
// //             {inbound
// //               ? inboundEntry
// //                 ? "مذكرات الإدخال"
// //                 : "مذكرات الاستلام"
// //               : transferMode
// //                 ? "محضر تركيب وتنسيق"
// //                 : "مذكرات التسليم"}
// //           </h1>
// //           <p className="mt-2 text-sm text-muted-foreground">
// //             افتح أي صف لاستعراض المذكرة؛ الإجراءات متاحة من داخل تفاصيلها.
// //           </p>
// //         </div>
// //         {canCreate && (
// //           <Dialog
// //             open={open}
// //             onOpenChange={nextOpen => {
// //               if (nextOpen) setOpen(true);
// //               else closeEditor();
// //             }}
// //           >
// //             <DialogContent
// //               dir="rtl"
// //               className="memo-editor-dialog flex h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] max-h-none max-w-[1500px] flex-col overflow-hidden border-[#86cef0] p-0"
// //             >
// //               <DialogHeader className="legacy-hero-sky shrink-0 border-b-4 border-[#e34b34] p-4 text-white">
// //                 <div className="flex items-center justify-between gap-3">
// //                   <DialogTitle className="flex items-center gap-3 text-right text-xl">
// //                     <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
// //                       <Icon className="h-5 w-5" />
// //                     </span>
// //                     {inbound
// //                       ? inboundEntry
// //                         ? "مذكرة إدخال"
// //                         : "مذكرة استلام"
// //                       : transferMode
// //                         ? "محضر تركيب وتنسيق"
// //                         : " مذكرة تسليم "}
// //                   </DialogTitle>
// //                   <DialogDescription className="sr-only">
// //                     نموذج إنشاء أو تعديل المذكرة وموادها.
// //                   </DialogDescription>
// //                   <Button
// //                     form="memo-form"
// //                     type="submit"
// //                     disabled={
// //                       createMutation.isPending || updateMutation.isPending
// //                     }
// //                     style={{ backgroundColor: accent }}
// //                   >
// //                     {createMutation.isPending || updateMutation.isPending
// //                       ? "جار الحفظ…"
// //                       : editTargetId !== null
// //                         ? "حفظ التعديل"
// //                         : "إنشاء المذكرة"}
// //                   </Button>
// //                 </div>
// //               </DialogHeader>
// //               <form
// //                 id="memo-form"
// //                 className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-4"
// //                 onSubmit={submit}
// //               >
// //                 {/* تم تعديل الشبكة لتكون أكثر إحكاماً وتقليل المسافات */}
// //                 <div className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
// //                   {fields.map(([label, value, setValue, type]) => (
// //                     <div key={label} className="bg-white/95 p-1.5">
// //                       <Label className="text-[11px] text-[#4b7792]">
// //                         {label}
// //                       </Label>
// //                       {type === "warehouse" ? (
// //                         <select
// //                           required
// //                           disabled={!inboundEntry}
// //                           className="mt-1 h-8 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold disabled:bg-slate-100 disabled:text-slate-700"
// //                           value={value}
// //                           onChange={event => setValue(event.target.value)}
// //                         >
// //                           <option value="">اختر المستودع</option>
// //                           {entities?.warehouses.map(warehouse => (
// //                             <option key={warehouse.id} value={warehouse.id}>
// //                               {warehouse.name}
// //                             </option>
// //                           ))}
// //                         </select>
// //                       ) : type === "party" ? (
// //                         !inbound && draftClassification === "transfer" ? (
// //                           <div className="mt-1 space-y-1.5">
// //                             <div className="flex gap-1 rounded-md bg-slate-100 p-1">
// //                               <Button
// //                                 type="button"
// //                                 size="sm"
// //                                 variant={recipientMode === "party" ? "default" : "ghost"}
// //                                 className="h-7 flex-1 px-2 text-[11px]"
// //                                 onClick={() => {
// //                                   setRecipientMode("party");
// //                                   setDestinationWarehouseId("");
// //                                 }}
// //                               >
// //                                 جهة / شخص
// //                               </Button>
// //                               <Button
// //                                 type="button"
// //                                 size="sm"
// //                                 variant={recipientMode === "warehouse" ? "default" : "ghost"}
// //                                 className="h-7 flex-1 px-2 text-[11px]"
// //                                 onClick={() => {
// //                                   setRecipientMode("warehouse");
// //                                   setPartyId("");
// //                                 }}
// //                               >
// //                                 مستودع
// //                               </Button>
// //                             </div>
// //                             {recipientMode === "warehouse" ? (
// //                               <MemoWarehousePicker
// //                                 value={destinationWarehouseId}
// //                                 onChange={setDestinationWarehouseId}
// //                                 warehouses={(transferDestinations ?? []).filter(row => row.id !== Number(warehouseId))}
// //                                 placeholder="ابحث عن المستودع المستلم"
// //                               />
// //                             ) : (
// //                               <MemoPartyPicker
// //                                 value={partyId}
// //                                 onChange={setPartyId}
// //                                 canCreate={canCreateParty}
// //                               />
// //                             )}
// //                           </div>
// //                         ) : (
// //                           <MemoPartyPicker
// //                             value={partyId}
// //                             onChange={setPartyId}
// //                             canCreate={canCreateParty}
// //                           />
// //                         )
// //                       ) : (
// //                         <Input
// //                           required={
// //                             label === "الرقم المتسلسل" ||
// //                             label === "الرقم المالي"
// //                           }
// //                           readOnly={
// //                             label === "الرقم المتسلسل" && automaticSerialNumber
// //                           }
// //                           type={type}
// //                           value={value}
// //                           onChange={event => setValue(event.target.value)}
// //                           className="mt-1 h-8 border-[#b8ddeb]"
// //                         />
// //                       )}
// //                       {label === "الرقم المتسلسل" && (
// //                         <p className="mt-1 text-[10px] text-[#4b7792]">
// //                           {Number(nextSerialNumber) > MEMOS_PER_FOLDER
// //                             ? `اكتملت أرقام الصفحات حتى ${MEMOS_PER_FOLDER}. اختر رقم مجلد آخر.`
// //                             : `رقم أول صفحة؛ كل ${MEMO_PRINT_ROWS_PER_PAGE} مادة تستهلك رقمًا متسلسلًا.`}
// //                         </p>
// //                       )}
// //                       {label === "الرقم المالي" && (
// //                         <p className="mt-1 text-[10px] text-[#4b7792]">
// //                           يُدخل يدويًا ولا يرتبط بالرقم التسلسلي.
// //                         </p>
// //                       )}
// //                     </div>
// //                   ))}
// //                 </div>
// //                 <div className="grid shrink-0 gap-2 rounded-xl border border-[#bce2f3] bg-[#f7fdff] p-3 md:grid-cols-2">
// //                   <div className="hidden">
// //                     <Label className="text-[11px] text-[#4b7792]">
// //                       نوع العملية
// //                     </Label>
// //                     {inbound ? (
// //                       <select
// //                         className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
// //                         value={entryClassification}
// //                         onChange={event =>
// //                           setEntryClassification(
// //                             event.target.value as "new_receipt" | "returned_old"
// //                           )
// //                         }
// //                       >
// //                         <option value="new_receipt">
// //                           استلام مواد جديدة — تدخل أول مرة للمستودع
// //                         </option>
// //                         <option value="returned_old">
// //                           إدخال مواد قديمة — مواد مُرجعة
// //                         </option>
// //                       </select>
// //                     ) : transferMode ? (
// //                       <div className="mt-1.5 flex h-9 items-center rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold">
// //                         تركيب وتنسيق
// //                       </div>
// //                     ) : (
// //                       <select
// //                         className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
// //                         value={outboundClassification}
// //                         onChange={event =>
// //                           setOutboundClassification(
// //                             event.target.value as "adjustment" | "transfer"
// //                           )
// //                         }
// //                       >
// //                         <option value="adjustment">تسليم — بلا سعر</option>
// //                         <option value="transfer">تركيب وتنسيق</option>
// //                       </select>
// //                     )}
// //                     <p className="mt-1 text-[10px] text-[#4b7792]">
// //                       {memoClassificationDescription(draftClassification)}
// //                     </p>
// //                   </div>
// //                   <div>
// //                     <Label className="text-[11px] text-[#4b7792]">
// //                       ملاحظات
// //                     </Label>
// //                     <Input
// //                       className="mt-1.5 h-9 border-[#b8ddeb]"
// //                       value={memoNotes}
// //                       onChange={event => setMemoNotes(event.target.value)}
// //                       placeholder="ملاحظات اختيارية"
// //                     />
// //                   </div>
// //                 </div>
// //                 <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
// //                   <Badge className="border-0 bg-[#e9f8ff] px-3 py-1.5 text-[#07518e] hover:bg-[#e9f8ff]">
// //                     {inbound
// //                       ? "مذكرة إدخال"
// //                       : transferMode
// //                         ? "محضر تركيب وتنسيق"
// //                         : "مذكرة تسليم"}
// //                   </Badge>
// //                 </div>
// //                 <div className="grid min-h-[360px] flex-none gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
// //                   <div className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
// //                     <div className="flex shrink-0 flex-col gap-2 bg-[#eaf8fe] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
// //                       <div>
// //                         <h3 className="font-extrabold text-[#07518e]">
// //                           مواد المذكرة
// //                         </h3>
// //                         <p className="mt-0.5 text-xs text-[#4b7792]">
// //                           تظهر المواد المختارة هنا مباشرة، ويمكن تمرير القائمة
// //                           عند زيادة المواد.
// //                         </p>
// //                       </div>
// //                       <Button
// //                         type="button"
// //                         variant="outline"
// //                         size="sm"
// //                         onClick={() => {
// //                           setLines(current => [...current, emptyLine()]);
// //                           setPickerLine(lines.length);
// //                         }}
// //                       >
// //                         <Plus className="ml-1 h-4 w-4" />
// //                         إضافة مادة
// //                       </Button>
// //                     </div>
// //                     <div className="memo-items-scroll min-h-0 flex-1 basis-0 overflow-y-auto overflow-x-auto overscroll-contain bg-white">
// //                       <table
// //                         className={`w-full ${priceAllowed ? "min-w-[800px]" : "min-w-[650px]"} text-right`}
// //                       >
// //                         <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
// //                           <tr>
// //                             <th className="px-3 py-2">تسلسل</th>
// //                             <th className="px-3 py-2">الرمز</th>
// //                             <th className="px-3 py-2">اسم المادة</th>
// //                             <th className="px-3 py-2">ملاحظات المادة</th>
// //                             <th className="px-3 py-2">الوحدة</th>
// //                             <th className="px-3 py-2">الكمية</th>
// //                             {priceAllowed && (
// //                               <th className="px-3 py-2">السعر</th>
// //                             )}
// //                             <th className="px-3 py-2">إجراء</th>
// //                           </tr>
// //                         </thead>
// //                         <tbody>
// //                           {lines.length === 0 ? (
// //                             <tr>
// //                               <td
// //                                 colSpan={priceAllowed ? 7 : 6}
// //                                 className="h-28 px-3 py-8 text-center text-sm font-semibold text-[#4b7792]"
// //                               >
// //                                 لم تتم إضافة أي مادة بعد. اختر «إضافة مادة» ثم
// //                                 اضغط على مادة من لوحة البحث.
// //                               </td>
// //                             </tr>
// //                           ) : (
// //                             lines.map((line, index) => {
// //                               const material = materials.find(
// //                                 item => item.id === Number(line.materialId)
// //                               );
// //                               return (
// //                                 <tr
// //                                   key={index}
// //                                   className="border-t border-[#d9eff9]"
// //                                 >
// //                                   <td className="px-3 py-2 text-sm">
// //                                     {index + 1}
// //                                   </td>
// //                                   <td className="px-3 py-2 text-sm text-muted-foreground">
// //                                     {displayCode(material?.code)}
// //                                   </td>
// //                                   <td className="px-3 py-2">
// //                                     <Button
// //                                       type="button"
// //                                       variant="ghost"
// //                                       className="h-8 px-1 text-[#07518e]"
// //                                       onClick={() => setPickerLine(index)}
// //                                     >
// //                                       <PackageSearch className="ml-1 h-4 w-4" />
// //                                       {material?.name || "اضغط لاختيار مادة"}
// //                                     </Button>
// //                                   </td>
// //                                   {/* تم إزالة التكرار هنا (كان هناك حقلان للملاحظات) */}
// //                                   <td className="min-w-[220px] px-3 py-2">
// //                                     <Input
// //                                       className="h-8"
// //                                       value={
// //                                         line.materialNotes ??
// //                                         material?.description ??
// //                                         ""
// //                                       }
// //                                       onChange={event =>
// //                                         updateLine(index, {
// //                                           materialNotes: event.target.value,
// //                                         })
// //                                       }
// //                                       placeholder="أدخل ملاحظات المادة"
// //                                     />
// //                                   </td>
// //                                   <td className="px-3 py-2 text-sm">
// //                                     {material?.unit || ""}
// //                                   </td>
// //                                   <td className="px-3 py-2">
// //                                     <Input
// //                                       required
// //                                       type="number"
// //                                       min="0.001"
// //                                       step="0.001"
// //                                       inputMode="decimal"
// //                                       pattern="[0-9]*"
// //                                       className="h-8 w-28"
// //                                       value={line.quantity}
// //                                       onChange={event =>
// //                                         updateLine(index, {
// //                                           quantity: event.target.value,
// //                                         })
// //                                       }
// //                                     />
// //                                     {stockErrorByLine.has(index) && (
// //                                       <p className="mt-1 max-w-[220px] text-xs font-semibold text-destructive">
// //                                         {stockErrorByLine.get(index)}
// //                                       </p>
// //                                     )}
// //                                   </td>
// //                                   {priceAllowed && (
// //                                     <td className="px-3 py-2">
// //                                       <Input
// //                                         type="number"
// //                                         min="0"
// //                                         step="0.01"
// //                                         className="h-8 w-28"
// //                                         value={line.unitPrice}
// //                                         onChange={event =>
// //                                           updateLine(index, {
// //                                             unitPrice: event.target.value,
// //                                           })
// //                                         }
// //                                       />
// //                                     </td>
// //                                   )}
// //                                   <td className="px-3 py-2">
// //                                     {lines.length > 1 && (
// //                                       <Button
// //                                         type="button"
// //                                         variant="ghost"
// //                                         size="icon"
// //                                         onClick={() =>
// //                                           setLines(current =>
// //                                             current.filter(
// //                                               (_, row) => row !== index
// //                                             )
// //                                           )
// //                                         }
// //                                       >
// //                                         <Trash2 className="h-4 w-4 text-destructive" />
// //                                       </Button>
// //                                     )}
// //                                   </td>
// //                                 </tr>
// //                               );
// //                             })
// //                           )}
// //                         </tbody>
// //                       </table>
// //                     </div>
// //                   </div>
// //                   <aside
// //                     className="flex min-h-[320px] min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]"
// //                     aria-label="البحث عن مادة"
// //                   >
// //                     <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
// //                       <h3 className="font-extrabold text-[#07518e]">
// //                         بحث المواد
// //                       </h3>
// //                       <p className="mt-1 text-xs text-[#4b7792]">
// //                         اختر مادة لإضافتها، أو اكتب اسم مادة غير موجودة واضغط
// //                         Enter لإنشائها.
// //                       </p>
// //                       <div className="relative mt-3">
// //                         <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
// //                         <Input
// //                           className="h-9 pr-9"
// //                           value={materialSearch}
// //                           onChange={event =>
// //                             setMaterialSearch(event.target.value)
// //                           }
// //                           onKeyDown={event => {
// //                             if (event.key !== "Enter") return;
// //                             event.preventDefault();
// //                             event.stopPropagation();
// //                             if (
// //                               !materialSearch.trim() ||
// //                               filteredMaterials.length > 0
// //                             )
// //                               return;
// //                             openQuickMaterial();
// //                           }}
// //                           placeholder="بحث عام بالاسم أو الرمز"
// //                         />
// //                       </div>
// //                       {canCreateMaterial && (
// //                         <Button
// //                           type="button"
// //                           variant="outline"
// //                           onClick={openQuickMaterial}
// //                           className="mt-2 h-9 w-full border-dashed border-[#86cef0] text-[#07518e]"
// //                         >
// //                           <Plus className="ml-1 h-4 w-4" />
// //                           إنشاء مادة جديدة
// //                         </Button>
// //                       )}
// //                       {!inbound && (
// //                         <Button
// //                           type="button"
// //                           variant="ghost"
// //                           onClick={() => setShowAllMaterials(value => !value)}
// //                           className="mt-1 h-8 w-full text-xs text-[#07518e]"
// //                         >
// //                           {showAllMaterials
// //                             ? "عرض المواد ذات الرصيد فقط"
// //                             : "عرض كل المواد (مع التحقق من الرصيد)"}
// //                         </Button>
// //                       )}
// //                     </div>
// //                     <div className="min-h-0 flex-1 overflow-auto p-2">
// //                       {selectableMaterials.map(material => (
// //                         <button
// //                           key={material.id}
// //                           type="button"
// //                           onClick={() => selectMaterial(material.id)}
// //                           className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
// //                         >
// //                           <span className="truncate text-xs font-bold text-[#07518e]">
// //                             {material.name}
// //                           </span>
// //                           <span className="shrink-0 text-[11px] text-muted-foreground">
// //                             {displayCode(material.code)}
// //                           </span>
// //                         </button>
// //                       ))}
// //                     </div>
// //                   </aside>
// //                 </div>
// //                 <div className="flex shrink-0 justify-end gap-2">
// //                   <Button
// //                     disabled={
// //                       createMutation.isPending || updateMutation.isPending
// //                     }
// //                     style={{ backgroundColor: accent }}
// //                   >
// //                     {createMutation.isPending || updateMutation.isPending
// //                       ? "جار الحفظ…"
// //                       : editTargetId !== null
// //                         ? "حفظ التعديل"
// //                         : inbound
// //                           ? "إنشاء مذكرة الاستلام"
// //                           : transferMode
// //                             ? "حفظ محضر تركيب وتنسيق"
// //                             : "إرسال للمراجعة"}
// //                   </Button>
// //                 </div>
// //               </form>
// //             </DialogContent>
// //           </Dialog>
// //         )}
// //       </section>
// //       <Dialog
// //         open={pickerLine !== null}
// //         onOpenChange={visible => {
// //           if (!visible) {
// //             setPickerLine(null);
// //             setMaterialSearch("");
// //           }
// //         }}
// //       >
// //         <DialogContent
// //           dir="rtl"
// //           className="h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-h-none max-w-5xl overflow-hidden border-[#86cef0] p-0"
// //         >
// //           <DialogHeader className="shrink-0 border-b border-[#bce2f3] bg-[#effbff] px-6 py-4">
// //             <DialogTitle className="text-right text-xl text-[#07518e]">
// //               اختيار مادة للمذكرة
// //             </DialogTitle>
// //             <DialogDescription className="sr-only">
// //               ابحث عن مادة واخترها لإضافتها إلى سطر المذكرة.
// //             </DialogDescription>
// //             <p className="mt-1 text-xs text-[#4b7792]">
// //               اكتب للبحث، ثم اضغط على صف المادة فقط لإضافتها إلى البند.
// //             </p>
// //           </DialogHeader>
// //           <div className="p-5">
// //             <div className="relative">
// //               <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
// //               <Input
// //                 autoFocus
// //                 className="pr-9"
// //                 value={materialSearch}
// //                 onChange={event => setMaterialSearch(event.target.value)}
// //                 onKeyDown={event => {
// //                   if (event.key === "Enter") {
// //                     event.preventDefault();
// //                     event.stopPropagation();
// //                     requestQuickMaterial(event.currentTarget.value);
// //                   }
// //                 }}
// //                 placeholder="بحث عام بالاسم أو الرمز أو الباركود"
// //               />
// //             </div>
// //             <div className="mt-4 overflow-x-auto">
// //               <table className="w-full min-w-[620px] text-right">
// //                 <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
// //                   <tr>
// //                     <th className="px-3 py-3">الرمز</th>
// //                     <th className="px-3 py-3">اسم المادة</th>
// //                     <th className="px-3 py-3">الوحدة</th>
// //                     <th className="px-3 py-3">الباركود</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {selectableMaterials.map(material => (
// //                     <tr
// //                       key={material.id}
// //                       tabIndex={0}
// //                       role="button"
// //                       onClick={() => selectMaterial(material.id)}
// //                       onKeyDown={event => {
// //                         if (event.key === "Enter" || event.key === " ") {
// //                           event.preventDefault();
// //                           selectMaterial(material.id);
// //                         }
// //                       }}
// //                       className="memo-material-row border-t border-[#d9eff9]"
// //                     >
// //                       <td className="px-3 py-3 text-sm text-muted-foreground">
// //                         {displayCode(material.code)}
// //                       </td>
// //                       <td className="px-3 py-3 font-bold">{material.name}</td>
// //                       <td className="px-3 py-3 text-sm">{material.unit}</td>
// //                       <td className="px-3 py-3 text-sm text-muted-foreground">
// //                         {material.barcode || ""}
// //                       </td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </div>
// //         </DialogContent>
// //       </Dialog>
// //       <section className="grid gap-6">
// //         <Card className="soft-shadow border-white/75 bg-white/85">
// //           <CardContent className="p-0">
// //             <div className="flex flex-col gap-3 border-b border-slate-100 p-5">
// //               <div>
// //                 <h2 className="font-extrabold">سجل المذكرات</h2>
// //                 <p className="mt-1 text-xs text-muted-foreground">
// //                   البحث هنا يصفّي رأس المذكرة كاملًا، وليس موادها فقط.
// //                 </p>
// //               </div>
// //               <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
// //                 <div className="grid flex-1 gap-2 md:grid-cols-3">
// //                   {hasFinancialNumber && (
// //                     <Input
// //                       value={memoFinancialSearch}
// //                       onChange={event =>
// //                         setMemoFinancialSearch(event.target.value)
// //                       }
// //                       placeholder="بحث بالرقم المالي للمذكرة"
// //                       aria-label="بحث بالرقم المالي للمذكرة"
// //                     />
// //                   )}
// //                   <Input
// //                     value={memoSerialSearch}
// //                     onChange={event => setMemoSerialSearch(event.target.value)}
// //                     placeholder="بحث بالرقم المتسلسل للمذكرة"
// //                     aria-label="بحث بالرقم التسلسلي للمذكرة"
// //                   />
// //                   <Input
// //                     value={memoGeneralSearch}
// //                     onChange={event => setMemoGeneralSearch(event.target.value)}
// //                     placeholder="بحث عام برقم أو تاريخ أو جهة المذكرة"
// //                     aria-label="بحث عام في المذكرات"
// //                   />
// //                 </div>
// //                 {canCreate && (
// //                   <Button
// //                     type="button"
// //                     className="shrink-0"
// //                     style={{ backgroundColor: accent }}
// //                     onClick={() => {
// //                       setEditTargetId(null);
// //                       setOpen(true);
// //                     }}
// //                   >
// //                     <FilePlus2 className="ml-2 h-4 w-4" />
// //                     إنشاء مذكرة
// //                   </Button>
// //                 )}
// //                 {inbound && !inboundEntry && <IncomingTransferImport />}
// //               </div>
// //             </div>
// //             <div className="overflow-x-auto">
// //               <table className="w-full min-w-[700px] text-right">
// //                 <thead className="bg-slate-50/80 text-xs text-muted-foreground">
// //                   <tr>
// //                     <th className="px-5 py-3">الرقم</th>
// //                     <th className="px-5 py-3">الجهة</th>
// //                     <th className="px-5 py-3">المستودع</th>
// //                     <th className="px-5 py-3">التاريخ</th>
// //                     <th className="px-5 py-3">الحالة</th>
// //                     <th className="px-5 py-3">عرض</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody>
// //                   {memoRows.map(memo => (
// //                     <tr
// //                       key={memo.id}
// //                       role="button"
// //                       tabIndex={0}
// //                       aria-label={`عرض المذكرة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
// //                       onClick={() => setLocation(`/memos/${memo.id}`)}
// //                       onKeyDown={event => {
// //                         if (event.key === "Enter" || event.key === " ") {
// //                           event.preventDefault();
// //                           setLocation(`/memos/${memo.id}`);
// //                         }
// //                       }}
// //                       className="cursor-pointer border-t border-slate-100 text-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071ba]"
// //                     >
// //                       <td className="px-5 py-4 font-bold">
// //                         {displayMemoNumber(
// //                           memo.sourceMemoNumber,
// //                           memo.memoNumber
// //                         )}
// //                       </td>
// //                       <td className="px-5 py-4">{memo.partyName || ""}</td>
// //                       <td className="px-5 py-4 text-muted-foreground">
// //                         {memo.warehouseName}
// //                       </td>
// //                       <td className="px-5 py-4 text-muted-foreground">
// //                         {new Date(memo.memoDate).toLocaleDateString("ar")}
// //                       </td>
// //                       <td className="px-5 py-4">
// //                         <Badge
// //                           className={
// //                             memo.status === "approved"
// //                               ? "border-0 bg-[#e8f2e8] text-[#39744b]"
// //                               : "border-0 bg-[#fff1dc] text-[#a4650b]"
// //                           }
// //                         >
// //                           {statusLabel[memo.status]}
// //                         </Badge>
// //                       </td>
// //                       <td className="px-5 py-4">
// //                         <div className="flex items-center gap-1">
// //                           <Button
// //                             variant="ghost"
// //                             size="sm"
// //                             onClick={event => {
// //                               event.stopPropagation();
// //                               setLocation(`/memos/${memo.id}`);
// //                             }}
// //                           >
// //                             <ClipboardCheck className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
// //                             عرض المذكرة
// //                           </Button>
// //                           {/* أمين السر (warehouse_keeper): شهر واحد من الإنشاء فقط */}
// //                           {canCreate &&
// //                             memo.status === "draft" &&
// //                             canEditMemo(user?.role, memo.createdAt) && (
// //                             <Button
// //                               variant="ghost"
// //                               size="sm"
// //                               aria-label={`تعديل المذكرة المسودة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
// //                               onClick={event => {
// //                                 event.stopPropagation();
// //                                 setEditTargetId(memo.id);
// //                                 setOpen(true);
// //                               }}
// //                             >
// //                               <Pencil className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
// //                               تعديل المسودة
// //                             </Button>
// //                           )}
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   ))}
// //                 </tbody>
// //               </table>
// //             </div>
// //           </CardContent>
// //         </Card>
// //       </section>
// //       <MemoQuickMaterialDialog
// //         open={quickMaterialOpen}
// //         onOpenChange={setQuickMaterialOpen}
// //         initialName={materialSearch}
// //         onMaterialCreated={addCreatedMaterial}
// //       />
// //     </div>
// //   );
// // }



// import { Badge } from "@/components/ui/badge";
// import { Button } from "@/components/ui/button";
// import { Card, CardContent } from "@/components/ui/card";
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
// import { Input } from "@/components/ui/input";
// import { Label } from "@/components/ui/label";
// import { MemoPartyPicker } from "@/components/MemoPartyPicker";
// import { MemoQuickMaterialDialog } from "@/components/MemoQuickMaterialDialog";
// import IncomingTransferImport from "@/components/IncomingTransferImport";
// import { useAuth } from "@/_core/hooks/useAuth";
// import { displayCode } from "@/lib/displayCode";
// import { displayMemoNumber } from "@/lib/memoNumber";
// import { trpc } from "@/lib/trpc";
// import {
//   ArrowDownToLine,
//   ArrowUpFromLine,
//   CheckCircle2,
//   ClipboardCheck,
//   FilePlus2,
//   FileText,
//   PackageSearch,
//   Pencil,
//   Plus,
//   Printer,
//   Search,
//   Send,
//   ShieldCheck,
//   Trash2,
//   X,
// } from "lucide-react";
// import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
// import { useLocation } from "wouter";
// import { toast } from "sonner";
// import {
//   classifyMemo,
//   memoClassificationDescription,
//   memoClassificationHasPrice,
//   memoClassificationLabel,
//   type MemoClassification,
// } from "@shared/memoClassification";
// import { filterMaterials } from "@shared/materialSearch";
// import { filterMemos } from "@shared/memoSearch";
// import { canEditMemo } from "@shared/memoEditWindow";
// import {
//   MEMO_PRINT_ROWS_PER_PAGE,
//   MEMOS_PER_FOLDER,
// } from "@shared/memoSerial";

// const statusLabel = {
//   draft: "مسودة",
//   pending_review: "بانتظار المراجعة",
//   approved: "منفذة",
//   rejected: "مرفوضة",
//   cancelled: "ملغاة",
// } as const;
// type Line = {
//   materialId: string;
//   quantity: string;
//   unitPrice: string;
//   materialName?: string;
//   materialUnit?: string;
//   materialCode?: string;
//   materialNotes?: string;
// };
// const emptyLine = (): Line => ({
//   materialId: "",
//   quantity: "1",
//   unitPrice: "",
// });

// export default function MemosPage({
//   kind,
//   mode = "standard",
//   inboundMode = "receipt",
// }: {
//   kind: "inbound" | "outbound";
//   mode?: "standard" | "transfer";
//   inboundMode?: "receipt" | "entry";
// }) {
//   const inbound = kind === "inbound";
//   const inboundEntry = inbound && inboundMode === "entry";
//   const entryClassification: "new_receipt" | "returned_old" = inboundEntry
//     ? "returned_old"
//     : "new_receipt";
//   const setEntryClassification = (_value?: "new_receipt" | "returned_old") =>
//     toast.info(
//       "نوع هذه المذكرة محدد من خيار القائمة: الاستلام للمواد الجديدة والإدخال للمواد المُعادة."
//     );
//   const transferMode = mode === "transfer";
//   const accent = inbound ? "#0071ba" : "#d9442f";
//   const Icon = inbound ? ArrowDownToLine : ArrowUpFromLine;
//   const { isAuthenticated, user } = useAuth();
//   const [, setLocation] = useLocation();
//   const isDevelopment = import.meta.env.DEV;
//   const [open, setOpen] = useState(false);
//   const [pickerLine, setPickerLine] = useState<number | null>(null);
//   const [quickMaterialOpen, setQuickMaterialOpen] = useState(false);
//   const [pendingMaterialName, setPendingMaterialName] = useState<string | null>(
//     null
//   );
//   const materialSearchEnterRef = useRef(false);
//   const [materialSearch, setMaterialSearch] = useState("");
//   const [showAllMaterials, setShowAllMaterials] = useState(false);
//   const [memoGeneralSearch, setMemoGeneralSearch] = useState("");
//   const [memoFinancialSearch, setMemoFinancialSearch] = useState("");
//   const [memoSerialSearch, setMemoSerialSearch] = useState("");
//   const [editTargetId, setEditTargetId] = useState<number | null>(null);
//   const [memoNumber, setMemoNumber] = useState("");
//   const [memoDate, setMemoDate] = useState(() =>
//     new Date().toISOString().slice(0, 10)
//   );
//   const [warehouseId, setWarehouseId] = useState("");
//   const [partyId, setPartyId] = useState("");
//   const [destinationWarehouseId, setDestinationWarehouseId] = useState("");
//   const [folderNumber, setFolderNumber] = useState("");
//   const [orderNumber, setOrderNumber] = useState("");
//   const [orderDate, setOrderDate] = useState("");
//   const [invoiceNumber, setInvoiceNumber] = useState("");
//   const [invoiceDate, setInvoiceDate] = useState("");
//   const [referenceNumber, setReferenceNumber] = useState("");
//   const [outboundClassification, setOutboundClassification] = useState<
//     "adjustment" | "transfer"
//   >(() => (mode === "transfer" ? "transfer" : "adjustment"));
//   const draftClassification: MemoClassification = inbound
//     ? inboundEntry
//       ? "return"
//       : "purchase"
//     : transferMode
//       ? "transfer"
//       : outboundClassification;
//   const automaticSerialNumber = true;
//   const previousAutomaticSerialMode = useRef(automaticSerialNumber);
//   const [memoNotes, setMemoNotes] = useState("");
//   const [lines, setLines] = useState<Line[]>([emptyLine()]);
//   const usePreview = isDevelopment && !isAuthenticated;
//   // تشغيل المشروع محلياً لا يمنح صلاحية تغيير المستودع؛ المدير فقط يستطيع ذلك.
//   const canChooseWarehouse = user?.role === "admin";
//   const sessionWarehouseId =
//     (user as (typeof user & { warehouseId?: number | null }) | null)
//       ?.warehouseId ?? null;
//   const assignedWarehouses = trpc.auth.assignedWarehouses.useQuery(undefined, {
//     enabled: isAuthenticated && !canChooseWarehouse,
//   });
//   const assignedWarehouseId =
//     sessionWarehouseId ??
//     (assignedWarehouses.data?.length === 1
//       ? assignedWarehouses.data[0].id
//       : null);
//   useEffect(() => {
//     if (!open || editTargetId !== null || canChooseWarehouse) return;
//     if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
//   }, [assignedWarehouseId, canChooseWarehouse, editTargetId, open]);
//   const live = trpc.memos.list.useQuery(
//     { type: kind },
//     { enabled: isAuthenticated }
//   );
//   const preview = trpc.memos.previewList.useQuery(
//     { type: kind },
//     { enabled: usePreview }
//   );
//   const entityLive = trpc.entities.overview.useQuery(undefined, {
//     enabled: isAuthenticated,
//   });
//   const entityPreview = trpc.entities.previewOverview.useQuery(undefined, {
//     enabled: usePreview,
//   });
//   const transferDestinationsLive = trpc.entities.transferDestinations.useQuery(undefined, {
//     enabled: isAuthenticated && kind === "outbound",
//   });
//   const transferDestinationsPreview = trpc.entities.previewTransferDestinations.useQuery(undefined, {
//     enabled: usePreview && kind === "outbound",
//   });
//   const nextMemoIdLive = trpc.memos.nextMemoId.useQuery(undefined, {
//     enabled: isAuthenticated,
//   });
//   const nextMemoIdPreview = trpc.memos.previewNextMemoId.useQuery(undefined, {
//     enabled: usePreview,
//   });
//   const nextSerialLive = trpc.memos.nextSerialNumber.useQuery(
//     { type: kind, classification: draftClassification, folderNumber },
//     {
//       enabled:
//         isAuthenticated && automaticSerialNumber && Boolean(folderNumber.trim()),
//     }
//   );
//   const nextSerialPreview = trpc.memos.previewNextSerialNumber.useQuery(
//     { type: kind, classification: draftClassification, folderNumber },
//     {
//       enabled:
//         usePreview && automaticSerialNumber && Boolean(folderNumber.trim()),
//     }
//   );
//   const materialsLive = trpc.materials.list.useQuery(
//     {
//       search: materialSearch,
//       warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
//     },
//     { enabled: isAuthenticated }
//   );
//   const materialsPreview = trpc.materials.previewList.useQuery(
//     {
//       search: materialSearch,
//       warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
//     },
//     { enabled: usePreview }
//   );
//   const editLive = trpc.memos.details.useQuery(
//     { id: editTargetId ?? 1 },
//     { enabled: editTargetId !== null && isAuthenticated }
//   );
//   const editPreview = trpc.memos.previewDetails.useQuery(
//     { id: editTargetId ?? 1 },
//     { enabled: editTargetId !== null && usePreview }
//   );
//   const editQuery = usePreview ? editPreview : editLive;
//   const rows = (usePreview ? preview.data : live.data) ?? [];
//   const entities = usePreview ? entityPreview.data : entityLive.data;
//   const transferDestinations = usePreview
//     ? transferDestinationsPreview.data
//     : transferDestinationsLive.data;
//   const nextMemoId = usePreview ? nextMemoIdPreview.data : nextMemoIdLive.data;
//   const nextSerialNumber = usePreview
//     ? nextSerialPreview.data
//     : nextSerialLive.data;
//   const loadedMaterials =
//     (usePreview ? materialsPreview.data : materialsLive.data) ?? [];
//   const selectedMaterialCache = lines
//     .filter(line => line.materialId && line.materialName)
//     .map(line => ({
//       id: Number(line.materialId),
//       code: line.materialCode ?? "",
//       name: line.materialName ?? "",
//       description: line.materialNotes ?? null,
//       unit: line.materialUnit ?? "",
//       barcode: null,
//       minimumStock: "0",
//       isActive: true,
//       currentQuantity: "0",
//     }));
//   const materials = [
//     ...loadedMaterials,
//     ...selectedMaterialCache.filter(
//       material =>
//         !loadedMaterials.some(
//           loadedMaterial => loadedMaterial.id === material.id
//         )
//     ),
//   ];
//   const filteredMaterials = useMemo(
//     () => filterMaterials(materials, { general: materialSearch }),
//     [materials, materialSearch]
//   );
//   const selectableMaterials = useMemo(
//     () =>
//       inbound || showAllMaterials
//         ? filteredMaterials
//         : filteredMaterials.filter(
//             material =>
//               Number(material.currentQuantity ?? 0) > 0 ||
//               lines.some(line => Number(line.materialId) === material.id)
//           ),
//     [filteredMaterials, inbound, lines, showAllMaterials]
//   );
//   const stockErrors = useMemo(() => {
//     if (inbound) return [] as Array<{ index: number; message: string }>;
//     const requestedByMaterial = new Map<number, number>();
//     lines.forEach(line => {
//       const materialId = Number(line.materialId);
//       const quantity = Number(line.quantity.replace(",", "."));
//       if (materialId > 0 && Number.isFinite(quantity) && quantity > 0) {
//         requestedByMaterial.set(
//           materialId,
//           (requestedByMaterial.get(materialId) ?? 0) + quantity
//         );
//       }
//     });
//     return lines.flatMap((line, index) => {
//       const materialId = Number(line.materialId);
//       if (!materialId) return [];
//       const material = materials.find(item => item.id === materialId);
//       const available = Number(material?.currentQuantity ?? 0);
//       const requested = requestedByMaterial.get(materialId) ?? 0;
//       if (available <= 0)
//         return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» لا يوجد لها رصيد في المستودع المحدد.` }];
//       if (requested > available)
//         return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» رصيدها المتاح ${available}، وإجمالي المطلوب ${requested}.` }];
//       return [];
//     });
//   }, [inbound, lines, materials]);
//   const stockErrorByLine = new Map(
//     stockErrors.map(error => [error.index, error.message])
//   );
//   const materialQueryIsFetching = usePreview
//     ? materialsPreview.isFetching
//     : materialsLive.isFetching;
//   const memoRows = useMemo(() => {
//     const wantedClassification = inbound
//       ? inboundEntry
//         ? "return"
//         : "purchase"
//       : transferMode
//         ? "transfer"
//         : "adjustment";
//     const scopedRows = rows.filter(
//       memo =>
//         (memo.classification ??
//           classifyMemo({ type: memo.type, notes: memo.notes })) ===
//         wantedClassification
//     );
//     return filterMemos(scopedRows, {
//       general: memoGeneralSearch,
//       financialNumber: memoFinancialSearch,
//       serialNumber: memoSerialSearch,
//     });
//   }, [
//     inbound,
//     inboundEntry,
//     memoFinancialSearch,
//     memoGeneralSearch,
//     memoSerialSearch,
//     rows,
//     transferMode,
//   ]);
//   const utils = trpc.useUtils();
//   const canCreate =
//     isAuthenticated &&
//     ["data_entry", "warehouse_keeper", "admin"].includes(user?.role ?? "user");
//   const canCreateParty =
//     isAuthenticated &&
//     ["data_entry", "warehouse_keeper", "reviewer", "admin"].includes(
//       user?.role ?? "user"
//     );
//   const canCreateMaterial = isAuthenticated && user?.role === "admin";
//   const memoListPath = inbound
//     ? inboundEntry
//       ? "/entry"
//       : "/inbound"
//     : transferMode
//       ? "/transfer"
//       : "/outbound";
//   const clearForm = () => {
//     setMemoNumber("");
//     setWarehouseId(
//       !canChooseWarehouse && assignedWarehouseId
//         ? String(assignedWarehouseId)
//         : ""
//     );
//     setPartyId("");
//     setDestinationWarehouseId("");
//     setFolderNumber("");
//     setOrderNumber("");
//     setOrderDate("");
//     setInvoiceNumber("");
//     setInvoiceDate("");
//     setReferenceNumber("");
//     setOutboundClassification("adjustment");
//     setMemoNotes("");
//     setMaterialSearch("");
//     setMemoGeneralSearch("");
//     setMemoFinancialSearch("");
//     setMemoSerialSearch("");
//     setShowAllMaterials(false);
//     setLines([emptyLine()]);
//   };
//   useEffect(() => {
//     if (!canCreate) return;
//     const params = new URLSearchParams(window.location.search);
//     const createNew = params.get("newMemo") === "1";
//     const editId = params.get("editMemo");
//     if (!createNew && editId === null) return;

//     if (createNew) {
//       setEditTargetId(null);
//       clearForm();
//       setOpen(true);
//     } else {
//       const parsedEditId = Number(editId);
//       if (!Number.isInteger(parsedEditId) || parsedEditId < 0) return;
//       setEditTargetId(parsedEditId);
//       setOpen(true);
//     }
//     window.history.replaceState(
//       window.history.state,
//       "",
//       window.location.pathname
//     );
//   }, [canCreate]);
//   const closeEditor = () => {
//     const currentEditId = editTargetId;
//     setOpen(false);
//     setEditTargetId(null);
//     clearForm();
//     setLocation(
//       currentEditId !== null ? `/memos/${currentEditId}` : memoListPath
//     );
//   };
//   const createMutation = trpc.memos.create.useMutation({
//     onSuccess: async result => {
//       setOpen(false);
//       clearForm();
//       await utils.memos.list.invalidate({ type: kind });
//       await utils.memos.nextSerialNumber.invalidate();
//       await utils.memos.previewNextSerialNumber.invalidate();
//       await utils.memos.nextMemoId.invalidate();
//       await utils.memos.previewNextMemoId.invalidate();
//       toast.success("تم إنشاء المذكرة وترحيل حركتها إلى المخزون بنجاح.");
//       setLocation(`/memos/${result.id}`);
//     },
//     onError: error => toast.error(error.message || "تعذر إنشاء المذكرة."),
//   });
//   const updateMutation = trpc.memos.update.useMutation({
//     onSuccess: async () => {
//       const updatedId = editTargetId;
//       setOpen(false);
//       setEditTargetId(null);
//       clearForm();
//       await utils.memos.list.invalidate({ type: kind });
//       if (updatedId !== null) {
//         await Promise.all([
//           utils.memos.details.invalidate({ id: updatedId }),
//           utils.memos.previewDetails.invalidate({ id: updatedId }),
//         ]);
//       }
//       toast.success("تم تعديل المذكرة وتحديث المعاينة.");
//       if (updatedId !== null) setLocation(`/memos/${updatedId}`);
//       else setLocation(memoListPath);
//     },
//     onError: error => toast.error(error.message || "تعذر تعديل المذكرة."),
//   });
//   const updateLine = (index: number, update: Partial<Line>) =>
//     setLines(current =>
//       current.map((line, row) =>
//         row === index ? { ...line, ...update } : line
//       )
//     );
//   const selectMaterial = (id: number) => {
//     const selectedMaterial = materials.find(material => material.id === id);
//     const selectedMaterialDetails = selectedMaterial
//       ? {
//           materialId: String(id),
//           materialName: selectedMaterial.name,
//           materialUnit: selectedMaterial.unit,
//           materialCode: selectedMaterial.code,
//           materialNotes: selectedMaterial.description ?? "",
//         }
//       : { materialId: String(id) };
//     setLines(current => {
//       const requestedLine =
//         pickerLine !== null && !current[pickerLine]?.materialId
//           ? pickerLine
//           : -1;
//       const emptyLineIndex = current.findIndex(line => !line.materialId);
//       const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
//       if (targetLine >= 0)
//         return current.map((line, index) =>
//           index === targetLine ? { ...line, ...selectedMaterialDetails } : line
//         );
//       return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
//     });
//     setPickerLine(null);
//     setMaterialSearch("");
//   };
//   const addCreatedMaterial = (material: {
//     id: number;
//     code: string;
//     name: string;
//     unit: string;
//   }) => {
//     const selectedMaterialDetails = {
//       materialId: String(material.id),
//       materialName: material.name,
//       materialUnit: material.unit,
//       materialCode: material.code,
//       materialNotes: "",
//     };
//     setLines(current => {
//       const requestedLine =
//         pickerLine !== null && !current[pickerLine]?.materialId
//           ? pickerLine
//           : -1;
//       const emptyLineIndex = current.findIndex(line => !line.materialId);
//       const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
//       if (targetLine >= 0)
//         return current.map((line, index) =>
//           index === targetLine ? { ...line, ...selectedMaterialDetails } : line
//         );
//       return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
//     });
//     setPickerLine(null);
//     setMaterialSearch("");
//   };
//   const openQuickMaterial = () => {
//     if (!canCreateMaterial) {
//       toast.error("لا تملك صلاحية إضافة مادة جديدة.");
//       return;
//     }
//     setQuickMaterialOpen(true);
//   };
//   const requestQuickMaterial = (name: string) => {
//     const normalizedName = name.trim();
//     if (!normalizedName) return;
//     materialSearchEnterRef.current = true;
//     setMaterialSearch(normalizedName);
//     const matchingMaterials = filterMaterials(materials, {
//       general: normalizedName,
//     });
//     if (matchingMaterials.length > 0) return;
//     openQuickMaterial();
//   };
//   const priceAllowed = memoClassificationHasPrice(draftClassification);
//   const hasFinancialNumber =
//     (inbound && !inboundEntry) ||
//     (!inbound && draftClassification === "transfer");
//   useEffect(() => {
//     const memo = editQuery.data;
//     if (editTargetId === null || !memo) return;
//     if (!inbound && !transferMode)
//       setOutboundClassification(
//         memo.classification === "transfer" ? "transfer" : "adjustment"
//       );
//     setMemoNumber(memo.memoNumber);
//     setWarehouseId(String(memo.warehouseId ?? ""));
//     setPartyId(memo.partyId ? String(memo.partyId) : "");
//     setDestinationWarehouseId(memo.destinationWarehouseId ? String(memo.destinationWarehouseId) : "");
//     setMemoDate(new Date(memo.memoDate).toISOString().slice(0, 10));
//     setFolderNumber(memo.folderNumber ?? "");
//     setOrderNumber(memo.orderNumber ?? "");
//     setOrderDate(
//       memo.orderDate ? new Date(memo.orderDate).toISOString().slice(0, 10) : ""
//     );
//     setInvoiceNumber(memo.invoiceNumber ?? "");
//     setInvoiceDate(
//       memo.invoiceDate
//         ? new Date(memo.invoiceDate).toISOString().slice(0, 10)
//         : ""
//     );
//     setReferenceNumber(memo.referenceNumber ?? "");
//     // setMemoNotes(memo.notes ?? "");
//     setMemoNotes("");

//     setLines(
//       memo.items.map(item => ({
//         materialId: String(item.materialId),
//         quantity: String(Number(item.quantity)),
//         unitPrice: item.unitPrice ? String(item.unitPrice) : "",
//         materialName: item.name,
//         materialUnit: item.unit,
//         materialCode: item.code,
//         materialNotes: item.notes ?? "",
//       }))
//     );
//   }, [editQuery.data, editTargetId, inbound, transferMode]);
//   useEffect(() => {
//     if (!priceAllowed)
//       setLines(current =>
//         current.some(line => line.unitPrice)
//           ? current.map(line => ({ ...line, unitPrice: "" }))
//           : current
//       );
//   }, [priceAllowed]);
//   useEffect(() => {
//     if (!open) return;
//     if (!canChooseWarehouse) {
//       if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
//       return;
//     }
//     const currentWarehouse =
//       entities?.warehouses.find(warehouse =>
//         warehouse.name.trim().includes("المستودع المركزي")
//       ) ??
//       entities?.warehouses.find(warehouse =>
//         warehouse.name.trim().includes("مركز الحاسب")
//       ) ??
//       entities?.warehouses.find(
//         warehouse => warehouse.isActive && warehouse.kind === "central"
//       ) ??
//       entities?.warehouses.find(warehouse => warehouse.isActive);
//     if (currentWarehouse)
//       setWarehouseId(current => current || String(currentWarehouse.id));
//   }, [
//     assignedWarehouseId,
//     canChooseWarehouse,
//     entities?.warehouses,
//     open,
//   ]);
//   useEffect(() => {
//     if (!open || editTargetId !== null) return;
//     if (automaticSerialNumber)
//       setMemoNumber(
//         nextSerialNumber && Number(nextSerialNumber) <= MEMOS_PER_FOLDER
//           ? nextSerialNumber
//           : ""
//       );
//     else if (previousAutomaticSerialMode.current) setMemoNumber("");
//     previousAutomaticSerialMode.current = automaticSerialNumber;
//   }, [automaticSerialNumber, editTargetId, nextSerialNumber, open]);
//   const submit = (event: FormEvent<HTMLFormElement>) => {
//     event.preventDefault();
//     if (materialSearchEnterRef.current) {
//       materialSearchEnterRef.current = false;
//       return;
//     }
//     const invalidQuantity = lines.some(
//       line =>
//         line.materialId &&
//         (!/^\d+(?:[.,]\d+)?$/.test(line.quantity.trim()) ||
//           Number(line.quantity.replace(",", ".")) <= 0)
//     );
//     if (invalidQuantity) {
//       toast.error("أدخل كمية موجبة صحيحة أو عشرية مثل 1 أو 3.5.");
//       return;
//     }
//     if (stockErrors.length > 0) {
//       toast.error(stockErrors[0].message);
//       return;
//     }
//     const items = lines
//       .map(line => ({
//         materialId: Number(line.materialId),
//         quantity: Number(line.quantity.replace(",", ".")),
//         unitPrice:
//           priceAllowed && line.unitPrice ? Number(line.unitPrice) : undefined,
//         notes: line.materialNotes?.trim() || undefined,
//       }))
//       .filter(item => item.materialId > 0 && item.quantity > 0);
//     const normalizedMemoNumber = memoNumber.trim();
//     const normalizedFinancialNumber = referenceNumber.trim();
//     if (!warehouseId || !normalizedMemoNumber || !folderNumber.trim()) {
//       toast.error("أدخل الرقم التسلسلي ورقم المجلد واختر المستودع.");
//       return;
//     }
//     if (
//       automaticSerialNumber &&
//       (!/^\d+$/.test(normalizedMemoNumber) ||
//         Number(normalizedMemoNumber) < 1 ||
//         Number(normalizedMemoNumber) > MEMOS_PER_FOLDER)
//     ) {
//       toast.error(`يجب أن يكون الرقم المتسلسل بين 1 و${MEMOS_PER_FOLDER}.`);
//       return;
//     }
//     const requiredPageCount = Math.max(
//       1,
//       Math.ceil(items.length / MEMO_PRINT_ROWS_PER_PAGE)
//     );
//     if (
//       Number(normalizedMemoNumber) + requiredPageCount - 1 >
//       MEMOS_PER_FOLDER
//     ) {
//       toast.error(
//         `المذكرة تحتاج إلى ${requiredPageCount} صفحات، ولا تكفي أرقام الصفحات المتبقية في هذا المجلد.`
//       );
//       return;
//     }
//     if (hasFinancialNumber && !normalizedFinancialNumber) {
//       toast.error("أدخل الرقم المالي يدويًا.");
//       return;
//     }
//     const duplicate = rows.find(
//       memo =>
//         !automaticSerialNumber &&
//         memo.id !== editTargetId &&
//         memo.memoNumber.trim() === normalizedMemoNumber
//     );
//     if (duplicate) {
//       toast.error(
//         `رقم المذكرة ${normalizedMemoNumber} موجود مسبقًا في السجل. استخدم زر المعاينة للسجل الموجود بدل إنشاء نسخة مكررة.`
//       );
//       return;
//     }
//     if (!items.length) {
//       if (canCreateMaterial) openQuickMaterial();
//       else toast.error("اختر مادة واحدة على الأقل مع كمية صحيحة.");
//       return;
//     }
//     const warehouseRecipient =
//       kind === "outbound" &&
//       draftClassification === "transfer" &&
//       Boolean(destinationWarehouseId);
//     const mutationInput = {
//       type: kind,
//       classification: draftClassification,
//       memoNumber: normalizedMemoNumber,
//       memoDate: new Date(`${memoDate}T00:00:00`),
//       warehouseId: Number(warehouseId),
//       partyId: !warehouseRecipient && partyId ? Number(partyId) : undefined,
//       destinationWarehouseId: warehouseRecipient ? Number(destinationWarehouseId) : undefined,
//       folderNumber: folderNumber.trim(),
//       orderNumber: orderNumber || undefined,
//       orderDate: orderDate ? new Date(`${orderDate}T00:00:00`) : undefined,
//       invoiceNumber: hasFinancialNumber ? invoiceNumber.trim() || undefined : undefined,
//       invoiceDate: hasFinancialNumber && invoiceDate
//         ? new Date(`${invoiceDate}T00:00:00`)
//         : undefined,
//       referenceNumber: hasFinancialNumber ? normalizedFinancialNumber : undefined,
//       notes: `${memoClassificationLabel(draftClassification)} — ${memoClassificationDescription(draftClassification)}${memoNotes.trim() ? ` — ${memoNotes.trim()}` : ""}`,
//       items,
//     };
//     if (editTargetId !== null)
//       updateMutation.mutate({ id: editTargetId, ...mutationInput });
//     else createMutation.mutate(mutationInput);
//   };
//   const includeInvoiceFields = hasFinancialNumber;
//   const transferWarehouseOptions =
//     !inbound && draftClassification === "transfer"
//       ? (transferDestinations ?? []).filter(
//           warehouse => warehouse.id !== Number(warehouseId)
//         )
//       : [];
//   const fields = [
//     ["الرقم المتسلسل", memoNumber, setMemoNumber, "text"],
//     ...(hasFinancialNumber
//       ? ([
//           ["الرقم المالي", referenceNumber, setReferenceNumber, "text"],
//         ] as const)
//       : []),
//     ["التاريخ", memoDate, setMemoDate, "date"],
//     ["المستودع", warehouseId, setWarehouseId, "warehouse"],
//     [
//       !inbound && draftClassification === "transfer"
//         ? "الجهة / المورد / المستودع"
//         : "الجهة / المورد",
//       partyId,
//       setPartyId,
//       "party",
//     ],
//     ["رقم المجلد", folderNumber, setFolderNumber, "text"],
//     ["رقم الطلب", orderNumber, setOrderNumber, "text"],
//     ["تاريخ الطلب", orderDate, setOrderDate, "date"],
//     ...(includeInvoiceFields
//       ? ([
//           ["رقم الفاتورة", invoiceNumber, setInvoiceNumber, "text"],
//           ["تاريخ الفاتورة", invoiceDate, setInvoiceDate, "date"],
//         ] as const)
//       : []),
//   ] as const;
//   const allowedPartyTypes =
//     inbound && !inboundEntry
//       ? ["supplier", "both"]
//       : ["recipient", "internal", "both"];
//   const partyTypeLabel = (type: string) =>
//     type === "supplier"
//       ? "مورد / مسلم"
//       : type === "recipient"
//         ? "موظف / مستلم"
//         : type === "internal"
//           ? "موظف"
//           : "مورد ومستلم";
//   const activePickerLine = pickerLine ?? 0;
//   if (false && open)
//     return (
//       <div className="memo-page mx-auto max-w-[1500px]" dir="rtl">
//         <form
//           className="flex min-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-xl border border-[#86cef0] bg-[#f7fdff] shadow-xl"
//           onSubmit={submit}
//         >
//           <header className="legacy-hero-sky flex shrink-0 items-center justify-between border-b-4 border-[#e34b34] p-4 text-white">
//             <div className="flex items-center gap-3">
//               <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
//                 <Icon className="h-5 w-5" />
//               </span>
//               <div>
//                 <h1 className="text-xl font-extrabold">
//                   {inbound
//                     ? "مذكرة استلام"
//                     : transferMode
//                       ? "إنشاء محضر تركيب وتنسيق"
//                       : "إنشاء مذكرة تسليم "}
//                 </h1>
//                 <p className="mt-1 text-xs text-white/85">
//                   أدخل بيانات الرأس، ثم اختر الجهة والمواد قبل الحفظ.
//                 </p>
//               </div>
//             </div>
//             <Button
//               type="button"
//               variant="outline"
//               onClick={() => setOpen(false)}
//               className="border-white/65 bg-white/10 text-white hover:bg-white/20"
//             >
//               عودة إلى السجل
//             </Button>
//           </header>
//           <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
//             <section className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5">
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   رقم المذكرة
//                 </Label>
//                 <Input
//                   value={nextMemoId ? String(nextMemoId) : "جار التوليد…"}
//                   disabled
//                   className="mt-1.5 h-9 border-[#b8ddeb] disabled:bg-slate-100 disabled:text-slate-800"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   الرقم المتسلسل
//                 </Label>
//                 <Input
//                   required
//                   value={memoNumber}
//                   onChange={event => setMemoNumber(event.target.value)}
//                   readOnly={automaticSerialNumber}
//                   title={
//                     automaticSerialNumber
//                       ? "يُولّد تلقائياً حسب نوع المذكرة ورقم المجلد"
//                       : "أدخل الرقم يدوياً لهذا النوع من المذكرات"
//                   }
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//                 <p className="mt-1 text-[10px] text-[#4b7792]">
//                   {automaticSerialNumber ? "تلقائي حسب رقم المجلد" : "إدخال يدوي"}
//                 </p>
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">التاريخ</Label>
//                 <Input
//                   required
//                   type="date"
//                   value={memoDate}
//                   onChange={event => setMemoDate(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">المستودع</Label>
//                 <select
//                   required
//                   disabled={!canChooseWarehouse}
//                   className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
//                   value={warehouseId}
//                   onChange={event => setWarehouseId(event.target.value)}
//                 >
//                   <option value="">اختر المستودع</option>
//                   {entities?.warehouses.map(warehouse => (
//                     <option key={warehouse.id} value={warehouse.id}>
//                       {warehouse.name}
//                     </option>
//                   ))}
//                 </select>
//                 {!canChooseWarehouse && (
//                   <p className="mt-1 text-[10px] text-[#4b7792]">
//                     المستودع محدد حسب حسابك، وتغييره متاح للمدير فقط.
//                   </p>
//                 )}
//                 {!canChooseWarehouse && (
//                   <p className="mt-1 text-[10px] text-[#4b7792]">
//                     المستودع محدد حسب إسناد حسابك، وتغييره متاح للمدير فقط.
//                   </p>
//                 )}
//               </div>
//               <div className="bg-white/95 p-2">
//                 <MemoPartyPicker
//                   value={partyId}
//                   onChange={setPartyId}
//                   canCreate={canCreateParty}
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">رقم المجلد</Label>
//                 <Input
//                   value={folderNumber}
//                   onChange={event => setFolderNumber(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">رقم الطلب</Label>
//                 <Input
//                   value={orderNumber}
//                   onChange={event => setOrderNumber(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   تاريخ الطلب
//                 </Label>
//                 <Input
//                   type="date"
//                   value={orderDate}
//                   onChange={event => setOrderDate(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   رقم الفاتورة
//                 </Label>
//                 <Input
//                   value={invoiceNumber}
//                   onChange={event => setInvoiceNumber(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   تاريخ الفاتورة
//                 </Label>
//                 <Input
//                   type="date"
//                   value={invoiceDate}
//                   onChange={event => setInvoiceDate(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//               <div className="bg-white/95 p-2">
//                 <Label className="text-[11px] text-[#4b7792]">
//                   الرقم المالي
//                 </Label>
//                 <Input
//                   value={referenceNumber}
//                   onChange={event => setReferenceNumber(event.target.value)}
//                   className="mt-1.5 h-9 border-[#b8ddeb]"
//                 />
//               </div>
//             </section>
//             <section className="grid min-h-[420px] flex-1 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
//               <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
//                 <div className="flex shrink-0 items-center justify-between gap-3 bg-[#eaf8fe] px-4 py-3">
//                   <div>
//                     <h2 className="font-extrabold text-[#07518e]">
//                       مواد المذكرة
//                     </h2>
//                     <p className="mt-0.5 text-xs text-[#4b7792]">
//                       تظهر كل مادة تضيفها كسطر مستقل.
//                     </p>
//                   </div>
//                   <Button
//                     type="button"
//                     variant="outline"
//                     size="sm"
//                     onClick={() => {
//                       setLines(current => [...current, emptyLine()]);
//                       setPickerLine(lines.length);
//                     }}
//                   >
//                     <Plus className="ml-1 h-4 w-4" />
//                     إضافة مادة
//                   </Button>
//                 </div>
//                 <div className="memo-items-scroll min-h-0 flex-1 overflow-auto">
//                   <table
//                     className={`w-full ${priceAllowed ? "min-w-[1000px]" : "min-w-[850px]"} text-right`}
//                   >
//                     <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
//                       <tr>
//                         <th className="px-3 py-2">تسلسل</th>
//                         <th className="px-3 py-2">الرمز</th>
//                         <th className="px-3 py-2">اسم المادة</th>
//                         <th className="px-3 py-2">ملاحظات المادة</th>
//                         <th className="px-3 py-2">الوحدة</th>
//                         <th className="px-3 py-2">الكمية</th>
//                         {priceAllowed && <th className="px-3 py-2">السعر</th>}
//                         <th className="px-3 py-2">إجراء</th>
//                       </tr>
//                     </thead>
//                     <tbody>
//                       {lines.map((line, index) => {
//                         const material = materials.find(
//                           item => item.id === Number(line.materialId)
//                         );
//                         return (
//                           <tr key={index} className="border-t border-[#d9eff9]">
//                             <td className="px-3 py-2 text-sm">{index + 1}</td>
//                             <td className="px-3 py-2 text-sm text-muted-foreground">
//                               {displayCode(material?.code)}
//                             </td>
//                             <td className="px-3 py-2">
//                               <Button
//                                 type="button"
//                                 variant="ghost"
//                                 className="h-8 px-1 text-[#07518e]"
//                                 onClick={() => setPickerLine(index)}
//                               >
//                                 <PackageSearch className="ml-1 h-4 w-4" />
//                                 {material?.name || "اضغط لاختيار مادة"}
//                               </Button>
//                             </td>
//                             <td className="min-w-[220px] px-3 py-2">
//                               <Input
//                                 className="h-8"
//                                 value={
//                                   line.materialNotes ??
//                                   material?.description ??
//                                   ""
//                                 }
//                                 onChange={event =>
//                                   updateLine(index, {
//                                     materialNotes: event.target.value,
//                                   })
//                                 }
//                                 placeholder="أدخل ملاحظات المادة"
//                               />
//                             </td>
//                             <td className="px-3 py-2 text-sm">
//                               {material?.unit || ""}
//                             </td>
//                             <td className="px-3 py-2">
//                               <Input
//                                 required
//                                 type="number"
//                                 min="0.001"
//                                 step="0.001"
//                                 inputMode="decimal"
//                                 className="h-8 w-28"
//                                 value={line.quantity}
//                                 onChange={event =>
//                                   updateLine(index, {
//                                     quantity: event.target.value,
//                                   })
//                                 }
//                               />
//                             </td>
//                             {priceAllowed && (
//                               <td className="px-3 py-2">
//                                 <Input
//                                   type="number"
//                                   min="0"
//                                   step="0.01"
//                                   className="h-8 w-28"
//                                   value={line.unitPrice}
//                                   onChange={event =>
//                                     updateLine(index, {
//                                       unitPrice: event.target.value,
//                                     })
//                                   }
//                                 />
//                               </td>
//                             )}
//                             <td className="px-3 py-2">
//                               {lines.length > 1 && (
//                                 <Button
//                                   type="button"
//                                   variant="ghost"
//                                   size="icon"
//                                   onClick={() =>
//                                     setLines(current =>
//                                       current.filter((_, row) => row !== index)
//                                     )
//                                   }
//                                 >
//                                   <Trash2 className="h-4 w-4 text-destructive" />
//                                 </Button>
//                               )}
//                             </td>
//                           </tr>
//                         );
//                       })}
//                     </tbody>
//                   </table>
//                 </div>
//               </div>
//               <aside className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]">
//                 <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
//                   <h2 className="font-extrabold text-[#07518e]">بحث المواد</h2>
//                   <p className="mt-1 text-xs text-[#4b7792]">
//                     إذا لم تظهر نتيجة، اضغط Enter لإضافة المادة الجديدة.
//                   </p>
//                   <div className="relative mt-3">
//                     <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
//                     <Input
//                       autoFocus
//                       className="h-9 pr-9"
//                       value={materialSearch}
//                       onChange={event => setMaterialSearch(event.target.value)}
//                       onKeyDown={event => {
//                         if (event.key === "Enter") {
//                           event.preventDefault();
//                           requestQuickMaterial(event.currentTarget.value);
//                         }
//                       }}
//                       placeholder="بحث عام بالاسم أو الرمز"
//                     />
//                   </div>
//                 </div>
//                 <div className="min-h-0 flex-1 overflow-auto p-2">
//                   {filteredMaterials.map(material => (
//                     <button
//                       key={material.id}
//                       type="button"
//                       onClick={() => selectMaterial(material.id)}
//                       className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
//                     >
//                       <span className="truncate text-xs font-bold text-[#07518e]">
//                         {material.name}
//                       </span>
//                       <span className="shrink-0 text-[11px] text-muted-foreground">
//                         {displayCode(material.code)}
//                       </span>
//                     </button>
//                   ))}
//                   {materialSearch.trim() &&
//                     !materialQueryIsFetching &&
//                     filteredMaterials.length === 0 && (
//                       <Button
//                         type="button"
//                         variant="outline"
//                         onClick={openQuickMaterial}
//                         className="mt-2 h-auto w-full whitespace-normal border-dashed border-[#86cef0] py-3 text-[#07518e]"
//                       >
//                         إضافة مادة جديدة باسم «{materialSearch.trim()}»
//                       </Button>
//                     )}
//                 </div>
//               </aside>
//             </section>
//             <footer className="flex shrink-0 justify-end gap-2">
//               <Button type="button" variant="outline" onClick={closeEditor}>
//                 إلغاء
//               </Button>
//               <Button
//                 disabled={createMutation.isPending || updateMutation.isPending}
//                 style={{ backgroundColor: accent }}
//               >
//                 {createMutation.isPending || updateMutation.isPending
//                   ? "جار الحفظ…"
//                   : editTargetId !== null
//                     ? "حفظ التعديل"
//                     : "إنشاء المذكرة"}
//               </Button>
//             </footer>
//           </div>
//         </form>
//         <MemoQuickMaterialDialog
//           open={quickMaterialOpen}
//           onOpenChange={setQuickMaterialOpen}
//           initialName={materialSearch}
//           onMaterialCreated={addCreatedMaterial}
//         />
//       </div>
//     );
//   return (
//     <div
//       className="memo-page mx-auto max-w-[1480px] space-y-6"
//       data-inbound-mode={inbound ? inboundMode : undefined}
//       dir="rtl"
//     >
//       <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
//         <div>
//           <p className="text-sm font-semibold" style={{ color: accent }}>
//             {inbound
//               ? inboundEntry
//                 ? "إدخال المواد المُعادة"
//                 : "توريد واستلام"
//               : transferMode
//                 ? "محضر تركيب وتنسيق"
//                 : "صرف وتسليم"}
//           </p>
//           <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
//             {inbound
//               ? inboundEntry
//                 ? "مذكرات الإدخال"
//                 : "مذكرات الاستلام"
//               : transferMode
//                 ? "محضر تركيب وتنسيق"
//                 : "مذكرات التسليم"}
//           </h1>
//           <p className="mt-2 text-sm text-muted-foreground">
//             افتح أي صف لاستعراض المذكرة؛ الإجراءات متاحة من داخل تفاصيلها.
//           </p>
//         </div>
//         {canCreate && (
//           <Dialog
//             open={open}
//             onOpenChange={nextOpen => {
//               if (nextOpen) setOpen(true);
//               else closeEditor();
//             }}
//           >
//             <DialogContent
//               dir="rtl"
//               className="memo-editor-dialog flex h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] max-h-none max-w-[1500px] flex-col overflow-hidden border-[#86cef0] p-0"
//             >
//               <DialogHeader className="legacy-hero-sky shrink-0 border-b-4 border-[#e34b34] p-4 text-white">
//                 <div className="flex items-center justify-between gap-3">
//                   <DialogTitle className="flex items-center gap-3 text-right text-xl">
//                     <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
//                       <Icon className="h-5 w-5" />
//                     </span>
//                     {inbound
//                       ? inboundEntry
//                         ? "مذكرة إدخال"
//                         : "مذكرة استلام"
//                       : transferMode
//                         ? "محضر تركيب وتنسيق"
//                         : " مذكرة تسليم "}
//                   </DialogTitle>
//                   <DialogDescription className="sr-only">
//                     نموذج إنشاء أو تعديل المذكرة وموادها.
//                   </DialogDescription>
//                   <Button
//                     form="memo-form"
//                     type="submit"
//                     disabled={
//                       createMutation.isPending || updateMutation.isPending
//                     }
//                     style={{ backgroundColor: accent }}
//                   >
//                     {createMutation.isPending || updateMutation.isPending
//                       ? "جار الحفظ…"
//                       : editTargetId !== null
//                         ? "حفظ التعديل"
//                         : "إنشاء المذكرة"}
//                   </Button>
//                 </div>
//               </DialogHeader>
//               <form
//                 id="memo-form"
//                 className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-4"
//                 onSubmit={submit}
//               >
//                 {/* تم تعديل الشبكة لتكون أكثر إحكاماً وتقليل المسافات */}
//                 <div className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
//                   {fields.map(([label, value, setValue, type]) => (
//                     <div key={label} className="bg-white/95 p-1.5">
//                       <Label className="text-[11px] text-[#4b7792]">
//                         {label}
//                       </Label>
//                       {type === "warehouse" ? (
//                         <select
//                           required
//                           disabled={!inboundEntry}
//                           className="mt-1 h-8 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold disabled:bg-slate-100 disabled:text-slate-700"
//                           value={value}
//                           onChange={event => setValue(event.target.value)}
//                         >
//                           <option value="">اختر المستودع</option>
//                           {entities?.warehouses.map(warehouse => (
//                             <option key={warehouse.id} value={warehouse.id}>
//                               {warehouse.name}
//                             </option>
//                           ))}
//                         </select>
//                       ) : type === "party" ? (
//                         <MemoPartyPicker
//                           value={value}
//                           onChange={nextValue => {
//                             setValue(nextValue);
//                             setDestinationWarehouseId("");
//                           }}
//                           canCreate={canCreateParty}
//                           warehouses={transferWarehouseOptions}
//                           selectedWarehouseId={destinationWarehouseId}
//                           onSelectWarehouse={
//                             !inbound && draftClassification === "transfer"
//                               ? warehouseId => {
//                                   setDestinationWarehouseId(warehouseId);
//                                   setPartyId("");
//                                 }
//                               : undefined
//                           }
//                           placeholder={
//                             !inbound && draftClassification === "transfer"
//                               ? "ابحث عن جهة أو مورد أو مستودع"
//                               : "ابحث عن جهة أو مورد"
//                           }
//                         />
//                       ) : (
//                         <Input
//                           required={
//                             label === "الرقم المتسلسل" ||
//                             label === "الرقم المالي"
//                           }
//                           readOnly={
//                             label === "الرقم المتسلسل" && automaticSerialNumber
//                           }
//                           type={type}
//                           value={value}
//                           onChange={event => setValue(event.target.value)}
//                           className="mt-1 h-8 border-[#b8ddeb]"
//                         />
//                       )}
//                       {label === "الرقم المتسلسل" && (
//                         <p className="mt-1 text-[10px] text-[#4b7792]">
//                           {Number(nextSerialNumber) > MEMOS_PER_FOLDER
//                             ? `اكتملت أرقام الصفحات حتى ${MEMOS_PER_FOLDER}. اختر رقم مجلد آخر.`
//                             : `رقم أول صفحة؛ كل ${MEMO_PRINT_ROWS_PER_PAGE} مادة تستهلك رقمًا متسلسلًا.`}
//                         </p>
//                       )}
//                       {label === "الرقم المالي" && (
//                         <p className="mt-1 text-[10px] text-[#4b7792]">
//                           يُدخل يدويًا ولا يرتبط بالرقم التسلسلي.
//                         </p>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//                 <div className="grid shrink-0 gap-2 rounded-xl border border-[#bce2f3] bg-[#f7fdff] p-3 md:grid-cols-2">
//                   <div className="hidden">
//                     <Label className="text-[11px] text-[#4b7792]">
//                       نوع العملية
//                     </Label>
//                     {inbound ? (
//                       <select
//                         className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
//                         value={entryClassification}
//                         onChange={event =>
//                           setEntryClassification(
//                             event.target.value as "new_receipt" | "returned_old"
//                           )
//                         }
//                       >
//                         <option value="new_receipt">
//                           استلام مواد جديدة — تدخل أول مرة للمستودع
//                         </option>
//                         <option value="returned_old">
//                           إدخال مواد قديمة — مواد مُرجعة
//                         </option>
//                       </select>
//                     ) : transferMode ? (
//                       <div className="mt-1.5 flex h-9 items-center rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold">
//                         تركيب وتنسيق
//                       </div>
//                     ) : (
//                       <select
//                         className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
//                         value={outboundClassification}
//                         onChange={event =>
//                           setOutboundClassification(
//                             event.target.value as "adjustment" | "transfer"
//                           )
//                         }
//                       >
//                         <option value="adjustment">تسليم — بلا سعر</option>
//                         <option value="transfer">تركيب وتنسيق</option>
//                       </select>
//                     )}
//                     <p className="mt-1 text-[10px] text-[#4b7792]">
//                       {memoClassificationDescription(draftClassification)}
//                     </p>
//                   </div>
//                   <div>
//                     <Label className="text-[11px] text-[#4b7792]">
//                       ملاحظات
//                     </Label>
//                     <Input
//                       className="mt-1.5 h-9 border-[#b8ddeb]"
//                       value={memoNotes}
//                       onChange={event => setMemoNotes(event.target.value)}
//                       placeholder="ملاحظات اختيارية"
//                     />
//                   </div>
//                 </div>
//                 <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
//                   <Badge className="border-0 bg-[#e9f8ff] px-3 py-1.5 text-[#07518e] hover:bg-[#e9f8ff]">
//                     {inbound
//                       ? "مذكرة إدخال"
//                       : transferMode
//                         ? "محضر تركيب وتنسيق"
//                         : "مذكرة تسليم"}
//                   </Badge>
//                 </div>
//                 <div className="grid min-h-[360px] flex-none gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
//                   <div className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
//                     <div className="flex shrink-0 flex-col gap-2 bg-[#eaf8fe] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
//                       <div>
//                         <h3 className="font-extrabold text-[#07518e]">
//                           مواد المذكرة
//                         </h3>
//                         <p className="mt-0.5 text-xs text-[#4b7792]">
//                           تظهر المواد المختارة هنا مباشرة، ويمكن تمرير القائمة
//                           عند زيادة المواد.
//                         </p>
//                       </div>
//                       <Button
//                         type="button"
//                         variant="outline"
//                         size="sm"
//                         onClick={() => {
//                           setLines(current => [...current, emptyLine()]);
//                           setPickerLine(lines.length);
//                         }}
//                       >
//                         <Plus className="ml-1 h-4 w-4" />
//                         إضافة مادة
//                       </Button>
//                     </div>
//                     <div className="memo-items-scroll min-h-0 flex-1 basis-0 overflow-y-auto overflow-x-auto overscroll-contain bg-white">
//                       <table
//                         className={`w-full ${priceAllowed ? "min-w-[800px]" : "min-w-[650px]"} text-right`}
//                       >
//                         <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
//                           <tr>
//                             <th className="px-3 py-2">تسلسل</th>
//                             <th className="px-3 py-2">الرمز</th>
//                             <th className="px-3 py-2">اسم المادة</th>
//                             <th className="px-3 py-2">ملاحظات المادة</th>
//                             <th className="px-3 py-2">الوحدة</th>
//                             <th className="px-3 py-2">الكمية</th>
//                             {priceAllowed && (
//                               <th className="px-3 py-2">السعر</th>
//                             )}
//                             <th className="px-3 py-2">إجراء</th>
//                           </tr>
//                         </thead>
//                         <tbody>
//                           {lines.length === 0 ? (
//                             <tr>
//                               <td
//                                 colSpan={priceAllowed ? 7 : 6}
//                                 className="h-28 px-3 py-8 text-center text-sm font-semibold text-[#4b7792]"
//                               >
//                                 لم تتم إضافة أي مادة بعد. اختر «إضافة مادة» ثم
//                                 اضغط على مادة من لوحة البحث.
//                               </td>
//                             </tr>
//                           ) : (
//                             lines.map((line, index) => {
//                               const material = materials.find(
//                                 item => item.id === Number(line.materialId)
//                               );
//                               return (
//                                 <tr
//                                   key={index}
//                                   className="border-t border-[#d9eff9]"
//                                 >
//                                   <td className="px-3 py-2 text-sm">
//                                     {index + 1}
//                                   </td>
//                                   <td className="px-3 py-2 text-sm text-muted-foreground">
//                                     {displayCode(material?.code)}
//                                   </td>
//                                   <td className="px-3 py-2">
//                                     <Button
//                                       type="button"
//                                       variant="ghost"
//                                       className="h-8 px-1 text-[#07518e]"
//                                       onClick={() => setPickerLine(index)}
//                                     >
//                                       <PackageSearch className="ml-1 h-4 w-4" />
//                                       {material?.name || "اضغط لاختيار مادة"}
//                                     </Button>
//                                   </td>
//                                   {/* تم إزالة التكرار هنا (كان هناك حقلان للملاحظات) */}
//                                   <td className="min-w-[220px] px-3 py-2">
//                                     <Input
//                                       className="h-8"
//                                       value={
//                                         line.materialNotes ??
//                                         material?.description ??
//                                         ""
//                                       }
//                                       onChange={event =>
//                                         updateLine(index, {
//                                           materialNotes: event.target.value,
//                                         })
//                                       }
//                                       placeholder="أدخل ملاحظات المادة"
//                                     />
//                                   </td>
//                                   <td className="px-3 py-2 text-sm">
//                                     {material?.unit || ""}
//                                   </td>
//                                   <td className="px-3 py-2">
//                                     <Input
//                                       required
//                                       type="number"
//                                       min="0.001"
//                                       step="0.001"
//                                       inputMode="decimal"
//                                       pattern="[0-9]*"
//                                       className="h-8 w-28"
//                                       value={line.quantity}
//                                       onChange={event =>
//                                         updateLine(index, {
//                                           quantity: event.target.value,
//                                         })
//                                       }
//                                     />
//                                     {stockErrorByLine.has(index) && (
//                                       <p className="mt-1 max-w-[220px] text-xs font-semibold text-destructive">
//                                         {stockErrorByLine.get(index)}
//                                       </p>
//                                     )}
//                                   </td>
//                                   {priceAllowed && (
//                                     <td className="px-3 py-2">
//                                       <Input
//                                         type="number"
//                                         min="0"
//                                         step="0.01"
//                                         className="h-8 w-28"
//                                         value={line.unitPrice}
//                                         onChange={event =>
//                                           updateLine(index, {
//                                             unitPrice: event.target.value,
//                                           })
//                                         }
//                                       />
//                                     </td>
//                                   )}
//                                   <td className="px-3 py-2">
//                                     {lines.length > 1 && (
//                                       <Button
//                                         type="button"
//                                         variant="ghost"
//                                         size="icon"
//                                         onClick={() =>
//                                           setLines(current =>
//                                             current.filter(
//                                               (_, row) => row !== index
//                                             )
//                                           )
//                                         }
//                                       >
//                                         <Trash2 className="h-4 w-4 text-destructive" />
//                                       </Button>
//                                     )}
//                                   </td>
//                                 </tr>
//                               );
//                             })
//                           )}
//                         </tbody>
//                       </table>
//                     </div>
//                   </div>
//                   <aside
//                     className="flex min-h-[320px] min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]"
//                     aria-label="البحث عن مادة"
//                   >
//                     <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
//                       <h3 className="font-extrabold text-[#07518e]">
//                         بحث المواد
//                       </h3>
//                       <p className="mt-1 text-xs text-[#4b7792]">
//                         اختر مادة لإضافتها، أو اكتب اسم مادة غير موجودة واضغط
//                         Enter لإنشائها.
//                       </p>
//                       <div className="relative mt-3">
//                         <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
//                         <Input
//                           className="h-9 pr-9"
//                           value={materialSearch}
//                           onChange={event =>
//                             setMaterialSearch(event.target.value)
//                           }
//                           onKeyDown={event => {
//                             if (event.key !== "Enter") return;
//                             event.preventDefault();
//                             event.stopPropagation();
//                             if (
//                               !materialSearch.trim() ||
//                               filteredMaterials.length > 0
//                             )
//                               return;
//                             openQuickMaterial();
//                           }}
//                           placeholder="بحث عام بالاسم أو الرمز"
//                         />
//                       </div>
//                       {canCreateMaterial && (
//                         <Button
//                           type="button"
//                           variant="outline"
//                           onClick={openQuickMaterial}
//                           className="mt-2 h-9 w-full border-dashed border-[#86cef0] text-[#07518e]"
//                         >
//                           <Plus className="ml-1 h-4 w-4" />
//                           إنشاء مادة جديدة
//                         </Button>
//                       )}
//                       {!inbound && (
//                         <Button
//                           type="button"
//                           variant="ghost"
//                           onClick={() => setShowAllMaterials(value => !value)}
//                           className="mt-1 h-8 w-full text-xs text-[#07518e]"
//                         >
//                           {showAllMaterials
//                             ? "عرض المواد ذات الرصيد فقط"
//                             : "عرض كل المواد (مع التحقق من الرصيد)"}
//                         </Button>
//                       )}
//                     </div>
//                     <div className="min-h-0 flex-1 overflow-auto p-2">
//                       {selectableMaterials.map(material => (
//                         <button
//                           key={material.id}
//                           type="button"
//                           onClick={() => selectMaterial(material.id)}
//                           className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
//                         >
//                           <span className="truncate text-xs font-bold text-[#07518e]">
//                             {material.name}
//                           </span>
//                           <span className="shrink-0 text-[11px] text-muted-foreground">
//                             {displayCode(material.code)}
//                           </span>
//                         </button>
//                       ))}
//                     </div>
//                   </aside>
//                 </div>
//                 <div className="flex shrink-0 justify-end gap-2">
//                   <Button
//                     disabled={
//                       createMutation.isPending || updateMutation.isPending
//                     }
//                     style={{ backgroundColor: accent }}
//                   >
//                     {createMutation.isPending || updateMutation.isPending
//                       ? "جار الحفظ…"
//                       : editTargetId !== null
//                         ? "حفظ التعديل"
//                         : inbound
//                           ? "إنشاء مذكرة الاستلام"
//                           : transferMode
//                             ? "حفظ محضر تركيب وتنسيق"
//                             : "إرسال للمراجعة"}
//                   </Button>
//                 </div>
//               </form>
//             </DialogContent>
//           </Dialog>
//         )}
//       </section>
//       <Dialog
//         open={pickerLine !== null}
//         onOpenChange={visible => {
//           if (!visible) {
//             setPickerLine(null);
//             setMaterialSearch("");
//           }
//         }}
//       >
//         <DialogContent
//           dir="rtl"
//           className="h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-h-none max-w-5xl overflow-hidden border-[#86cef0] p-0"
//         >
//           <DialogHeader className="shrink-0 border-b border-[#bce2f3] bg-[#effbff] px-6 py-4">
//             <DialogTitle className="text-right text-xl text-[#07518e]">
//               اختيار مادة للمذكرة
//             </DialogTitle>
//             <DialogDescription className="sr-only">
//               ابحث عن مادة واخترها لإضافتها إلى سطر المذكرة.
//             </DialogDescription>
//             <p className="mt-1 text-xs text-[#4b7792]">
//               اكتب للبحث، ثم اضغط على صف المادة فقط لإضافتها إلى البند.
//             </p>
//           </DialogHeader>
//           <div className="p-5">
//             <div className="relative">
//               <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
//               <Input
//                 autoFocus
//                 className="pr-9"
//                 value={materialSearch}
//                 onChange={event => setMaterialSearch(event.target.value)}
//                 onKeyDown={event => {
//                   if (event.key === "Enter") {
//                     event.preventDefault();
//                     event.stopPropagation();
//                     requestQuickMaterial(event.currentTarget.value);
//                   }
//                 }}
//                 placeholder="بحث عام بالاسم أو الرمز أو الباركود"
//               />
//             </div>
//             <div className="mt-4 overflow-x-auto">
//               <table className="w-full min-w-[620px] text-right">
//                 <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
//                   <tr>
//                     <th className="px-3 py-3">الرمز</th>
//                     <th className="px-3 py-3">اسم المادة</th>
//                     <th className="px-3 py-3">الوحدة</th>
//                     <th className="px-3 py-3">الباركود</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {selectableMaterials.map(material => (
//                     <tr
//                       key={material.id}
//                       tabIndex={0}
//                       role="button"
//                       onClick={() => selectMaterial(material.id)}
//                       onKeyDown={event => {
//                         if (event.key === "Enter" || event.key === " ") {
//                           event.preventDefault();
//                           selectMaterial(material.id);
//                         }
//                       }}
//                       className="memo-material-row border-t border-[#d9eff9]"
//                     >
//                       <td className="px-3 py-3 text-sm text-muted-foreground">
//                         {displayCode(material.code)}
//                       </td>
//                       <td className="px-3 py-3 font-bold">{material.name}</td>
//                       <td className="px-3 py-3 text-sm">{material.unit}</td>
//                       <td className="px-3 py-3 text-sm text-muted-foreground">
//                         {material.barcode || ""}
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </div>
//         </DialogContent>
//       </Dialog>
//       <section className="grid gap-6">
//         <Card className="soft-shadow border-white/75 bg-white/85">
//           <CardContent className="p-0">
//             <div className="flex flex-col gap-3 border-b border-slate-100 p-5">
//               <div>
//                 <h2 className="font-extrabold">سجل المذكرات</h2>
//                 <p className="mt-1 text-xs text-muted-foreground">
//                   البحث هنا يصفّي رأس المذكرة كاملًا، وليس موادها فقط.
//                 </p>
//               </div>
//               <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
//                 <div className="grid flex-1 gap-2 md:grid-cols-3">
//                   {hasFinancialNumber && (
//                     <Input
//                       value={memoFinancialSearch}
//                       onChange={event =>
//                         setMemoFinancialSearch(event.target.value)
//                       }
//                       placeholder="بحث بالرقم المالي للمذكرة"
//                       aria-label="بحث بالرقم المالي للمذكرة"
//                     />
//                   )}
//                   <Input
//                     value={memoSerialSearch}
//                     onChange={event => setMemoSerialSearch(event.target.value)}
//                     placeholder="بحث بالرقم المتسلسل للمذكرة"
//                     aria-label="بحث بالرقم التسلسلي للمذكرة"
//                   />
//                   <Input
//                     value={memoGeneralSearch}
//                     onChange={event => setMemoGeneralSearch(event.target.value)}
//                     placeholder="بحث عام برقم أو تاريخ أو جهة المذكرة"
//                     aria-label="بحث عام في المذكرات"
//                   />
//                 </div>
//                 {canCreate && (
//                   <Button
//                     type="button"
//                     className="shrink-0"
//                     style={{ backgroundColor: accent }}
//                     onClick={() => {
//                       setEditTargetId(null);
//                       setOpen(true);
//                     }}
//                   >
//                     <FilePlus2 className="ml-2 h-4 w-4" />
//                     إنشاء مذكرة
//                   </Button>
//                 )}
//                 {inbound && !inboundEntry && <IncomingTransferImport />}
//               </div>
//             </div>
//             <div className="overflow-x-auto">
//               <table className="w-full min-w-[700px] text-right">
//                 <thead className="bg-slate-50/80 text-xs text-muted-foreground">
//                   <tr>
//                     <th className="px-5 py-3">الرقم</th>
//                     <th className="px-5 py-3">الجهة</th>
//                     <th className="px-5 py-3">المستودع</th>
//                     <th className="px-5 py-3">التاريخ</th>
//                     <th className="px-5 py-3">الحالة</th>
//                     <th className="px-5 py-3">عرض</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {memoRows.map(memo => (
//                     <tr
//                       key={memo.id}
//                       role="button"
//                       tabIndex={0}
//                       aria-label={`عرض المذكرة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
//                       onClick={() => setLocation(`/memos/${memo.id}`)}
//                       onKeyDown={event => {
//                         if (event.key === "Enter" || event.key === " ") {
//                           event.preventDefault();
//                           setLocation(`/memos/${memo.id}`);
//                         }
//                       }}
//                       className="cursor-pointer border-t border-slate-100 text-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071ba]"
//                     >
//                       <td className="px-5 py-4 font-bold">
//                         {displayMemoNumber(
//                           memo.sourceMemoNumber,
//                           memo.memoNumber
//                         )}
//                       </td>
//                       <td className="px-5 py-4">{memo.partyName || ""}</td>
//                       <td className="px-5 py-4 text-muted-foreground">
//                         {memo.warehouseName}
//                       </td>
//                       <td className="px-5 py-4 text-muted-foreground">
//                         {new Date(memo.memoDate).toLocaleDateString("ar")}
//                       </td>
//                       <td className="px-5 py-4">
//                         <Badge
//                           className={
//                             memo.status === "approved"
//                               ? "border-0 bg-[#e8f2e8] text-[#39744b]"
//                               : "border-0 bg-[#fff1dc] text-[#a4650b]"
//                           }
//                         >
//                           {statusLabel[memo.status]}
//                         </Badge>
//                       </td>
//                       <td className="px-5 py-4">
//                         <div className="flex items-center gap-1">
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             onClick={event => {
//                               event.stopPropagation();
//                               setLocation(`/memos/${memo.id}`);
//                             }}
//                           >
//                             <ClipboardCheck className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
//                             عرض المذكرة
//                           </Button>
//                           {/* أمين السر (warehouse_keeper): شهر واحد من الإنشاء فقط */}
//                           {canCreate &&
//                             memo.status === "draft" &&
//                             canEditMemo(user?.role, memo.createdAt) && (
//                             <Button
//                               variant="ghost"
//                               size="sm"
//                               aria-label={`تعديل المذكرة المسودة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
//                               onClick={event => {
//                                 event.stopPropagation();
//                                 setEditTargetId(memo.id);
//                                 setOpen(true);
//                               }}
//                             >
//                               <Pencil className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
//                               تعديل المسودة
//                             </Button>
//                           )}
//                         </div>
//                       </td>
//                     </tr>
//                   ))}
//                 </tbody>
//               </table>
//             </div>
//           </CardContent>
//         </Card>
//       </section>
//       <MemoQuickMaterialDialog
//         open={quickMaterialOpen}
//         onOpenChange={setQuickMaterialOpen}
//         initialName={materialSearch}
//         onMaterialCreated={addCreatedMaterial}
//       />
//     </div>
//   );
// }


import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MemoPartyPicker } from "@/components/MemoPartyPicker";
import { MemoQuickMaterialDialog } from "@/components/MemoQuickMaterialDialog";
import RemovedItemsSection, { type RemovedItem } from "@/components/RemovedItemsSection";
import ImportFromReceipt from "@/components/ImportFromReceipt";
import InstallationImport from "@/components/InstallationImport";
import IncomingTransferImport from "@/components/IncomingTransferImport";
import { useAuth } from "@/_core/hooks/useAuth";
import { displayCode } from "@/lib/displayCode";
import { displayMemoNumber } from "@/lib/memoNumber";
import { trpc } from "@/lib/trpc";
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  ClipboardCheck,
  FilePlus2,
  FileText,
  PackageSearch,
  Pencil,
  Plus,
  Printer,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  classifyMemo,
  memoClassificationDescription,
  memoClassificationHasPrice,
  memoClassificationLabel,
  type MemoClassification,
} from "@shared/memoClassification";
import { filterMaterials } from "@shared/materialSearch";
import { filterMemos } from "@shared/memoSearch";
import { canEditMemo } from "@shared/memoEditWindow";
import {
  MEMO_PRINT_ROWS_PER_PAGE,
  MEMOS_PER_FOLDER,
} from "@shared/memoSerial";

const statusLabel = {
  draft: "مسودة",
  pending_review: "بانتظار المراجعة",
  approved: "منفذة",
  rejected: "مرفوضة",
  cancelled: "ملغاة",
} as const;
type Line = {
  materialId: string;
  quantity: string;
  unitPrice: string;
  materialName?: string;
  materialUnit?: string;
  materialCode?: string;
  materialNotes?: string;
};
const emptyLine = (): Line => ({
  materialId: "",
  quantity: "1",
  unitPrice: "",
});

export default function MemosPage({
  kind,
  mode = "standard",
  inboundMode = "receipt",
}: {
  kind: "inbound" | "outbound";
  mode?: "standard" | "transfer";
  inboundMode?: "receipt" | "entry";
}) {
  const inbound = kind === "inbound";
  const inboundEntry = inbound && inboundMode === "entry";
  const entryClassification: "new_receipt" | "returned_old" = inboundEntry
    ? "returned_old"
    : "new_receipt";
  const setEntryClassification = (_value?: "new_receipt" | "returned_old") =>
    toast.info(
      "نوع هذه المذكرة محدد من خيار القائمة: الاستلام للمواد الجديدة والإدخال للمواد المُعادة."
    );
  const transferMode = mode === "transfer";
  const accent = inbound ? "#0071ba" : "#d9442f";
  const Icon = inbound ? ArrowDownToLine : ArrowUpFromLine;
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const isDevelopment = import.meta.env.DEV;
  const [open, setOpen] = useState(false);
  const [pickerLine, setPickerLine] = useState<number | null>(null);
  const [quickMaterialOpen, setQuickMaterialOpen] = useState(false);
  const [pendingMaterialName, setPendingMaterialName] = useState<string | null>(
    null
  );
  const materialSearchEnterRef = useRef(false);
  const [materialSearch, setMaterialSearch] = useState("");
  const [showAllMaterials, setShowAllMaterials] = useState(false);
  const [memoGeneralSearch, setMemoGeneralSearch] = useState("");
  const [memoFinancialSearch, setMemoFinancialSearch] = useState("");
  const [memoSerialSearch, setMemoSerialSearch] = useState("");
  const [editTargetId, setEditTargetId] = useState<number | null>(null);
  const [memoNumber, setMemoNumber] = useState("");
  const [memoDate, setMemoDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [warehouseId, setWarehouseId] = useState("");
  const [externalInstall, setExternalInstall] = useState(false);
  const [removedItems, setRemovedItems] = useState<RemovedItem[]>([]);
  const [partyId, setPartyId] = useState("");
  const [destinationWarehouseId, setDestinationWarehouseId] = useState("");
  const [folderNumber, setFolderNumber] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [outboundClassification, setOutboundClassification] = useState<
    "adjustment" | "transfer"
  >(() => (mode === "transfer" ? "transfer" : "adjustment"));
  const draftClassification: MemoClassification = inbound
    ? inboundEntry
      ? "return"
      : "purchase"
    : transferMode
      ? "transfer"
      : outboundClassification;
  const automaticSerialNumber = true;
  const previousAutomaticSerialMode = useRef(automaticSerialNumber);
  const [lines, setLines] = useState<Line[]>([emptyLine()]);
  const usePreview = isDevelopment && !isAuthenticated;
  // تشغيل المشروع محلياً لا يمنح صلاحية تغيير المستودع؛ المدير فقط يستطيع ذلك.
  const canChooseWarehouse = user?.role === "admin";
  const sessionWarehouseId =
    (user as (typeof user & { warehouseId?: number | null }) | null)
      ?.warehouseId ?? null;
  const assignedWarehouses = trpc.auth.assignedWarehouses.useQuery(undefined, {
    enabled: isAuthenticated && !canChooseWarehouse,
  });
  const assignedWarehouseId =
    sessionWarehouseId ??
    (assignedWarehouses.data?.length === 1
      ? assignedWarehouses.data[0].id
      : null);
  useEffect(() => {
    if (!open || editTargetId !== null || canChooseWarehouse) return;
    if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
  }, [assignedWarehouseId, canChooseWarehouse, editTargetId, open]);
  const live = trpc.memos.list.useQuery(
    { type: kind },
    { enabled: isAuthenticated }
  );
  const preview = trpc.memos.previewList.useQuery(
    { type: kind },
    { enabled: usePreview }
  );
  const entityLive = trpc.entities.overview.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const entityPreview = trpc.entities.previewOverview.useQuery(undefined, {
    enabled: usePreview,
  });
  const transferDestinationsLive = trpc.entities.transferDestinations.useQuery(undefined, {
    enabled: isAuthenticated && kind === "outbound",
  });
  const transferDestinationsPreview = trpc.entities.previewTransferDestinations.useQuery(undefined, {
    enabled: usePreview && kind === "outbound",
  });
  const nextMemoIdLive = trpc.memos.nextMemoId.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const nextMemoIdPreview = trpc.memos.previewNextMemoId.useQuery(undefined, {
    enabled: usePreview,
  });
  const nextSerialLive = trpc.memos.nextSerialNumber.useQuery(
    { type: kind, classification: draftClassification, folderNumber },
    {
      enabled:
        isAuthenticated && automaticSerialNumber && Boolean(folderNumber.trim()),
    }
  );
  const nextSerialPreview = trpc.memos.previewNextSerialNumber.useQuery(
    { type: kind, classification: draftClassification, folderNumber },
    {
      enabled:
        usePreview && automaticSerialNumber && Boolean(folderNumber.trim()),
    }
  );
  const materialsLive = trpc.materials.list.useQuery(
    {
      search: materialSearch,
      warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
    },
    { enabled: isAuthenticated }
  );
  const materialsPreview = trpc.materials.previewList.useQuery(
    {
      search: materialSearch,
      warehouseId: !inbound && warehouseId ? Number(warehouseId) : undefined,
    },
    { enabled: usePreview }
  );
  const editLive = trpc.memos.details.useQuery(
    { id: editTargetId ?? 1 },
    { enabled: editTargetId !== null && isAuthenticated }
  );
  const editPreview = trpc.memos.previewDetails.useQuery(
    { id: editTargetId ?? 1 },
    { enabled: editTargetId !== null && usePreview }
  );
  const editQuery = usePreview ? editPreview : editLive;
  const rows = (usePreview ? preview.data : live.data) ?? [];
  const entities = usePreview ? entityPreview.data : entityLive.data;
  const transferDestinations = usePreview
    ? transferDestinationsPreview.data
    : transferDestinationsLive.data;
  const nextMemoId = usePreview ? nextMemoIdPreview.data : nextMemoIdLive.data;
  const nextSerialNumber = usePreview
    ? nextSerialPreview.data
    : nextSerialLive.data;
  const loadedMaterials =
    (usePreview ? materialsPreview.data : materialsLive.data) ?? [];
  const selectedMaterialCache = lines
    .filter(line => line.materialId && line.materialName)
    .map(line => ({
      id: Number(line.materialId),
      code: line.materialCode ?? "",
      name: line.materialName ?? "",
      description: line.materialNotes ?? null,
      unit: line.materialUnit ?? "",
      barcode: null,
      minimumStock: "0",
      isActive: true,
      currentQuantity: "0",
    }));
  const materials = [
    ...loadedMaterials,
    ...selectedMaterialCache.filter(
      material =>
        !loadedMaterials.some(
          loadedMaterial => loadedMaterial.id === material.id
        )
    ),
  ];
  const filteredMaterials = useMemo(
    () => filterMaterials(materials, { general: materialSearch }),
    [materials, materialSearch]
  );
  // استثناء: محضر التركيب في مستودع النقل مسموح حتى للمواد التي لا رصيد لها
  const noStockAllowed =
    !inbound &&
    draftClassification === "transfer" &&
    entities?.warehouses.find(warehouse => String(warehouse.id) === warehouseId)?.name.trim() === "مستودع النقل";
  const selectableMaterials = useMemo(
    () =>
      inbound || noStockAllowed || showAllMaterials
        ? filteredMaterials
        : filteredMaterials.filter(
            material =>
              Number(material.currentQuantity ?? 0) > 0 ||
              lines.some(line => Number(line.materialId) === material.id)
          ),
    [filteredMaterials, inbound, lines, showAllMaterials, noStockAllowed]
  );
  const stockErrors = useMemo(() => {
    if (inbound || noStockAllowed) return [] as Array<{ index: number; message: string }>;
    const requestedByMaterial = new Map<number, number>();
    lines.forEach(line => {
      const materialId = Number(line.materialId);
      const quantity = Number(line.quantity.replace(",", "."));
      if (materialId > 0 && Number.isFinite(quantity) && quantity > 0) {
        requestedByMaterial.set(
          materialId,
          (requestedByMaterial.get(materialId) ?? 0) + quantity
        );
      }
    });
    return lines.flatMap((line, index) => {
      const materialId = Number(line.materialId);
      if (!materialId) return [];
      const material = materials.find(item => item.id === materialId);
      const ownQuantity =
        editTargetId !== null && String(editQuery.data?.warehouseId) === warehouseId
          ? (editQuery.data?.items ?? [])
              .filter(item => item.materialId === materialId)
              .reduce((sum, item) => sum + Number(item.quantity), 0)
          : 0;
      const available = Number(material?.currentQuantity ?? 0) + ownQuantity;
      const requested = requestedByMaterial.get(materialId) ?? 0;
      if (available <= 0)
        return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» لا يوجد لها رصيد في المستودع المحدد.` }];
      if (requested > available)
        return [{ index, message: `المادة «${material?.name ?? "غير معروفة"}» رصيدها المتاح ${available}، وإجمالي المطلوب ${requested}.` }];
      return [];
    });
  }, [inbound, noStockAllowed, lines, materials, editTargetId, editQuery.data, warehouseId]);
  const stockErrorByLine = new Map(
    stockErrors.map(error => [error.index, error.message])
  );
  const materialQueryIsFetching = usePreview
    ? materialsPreview.isFetching
    : materialsLive.isFetching;
  const memoRows = useMemo(() => {
    const wantedClassification = inbound
      ? inboundEntry
        ? "return"
        : "purchase"
      : transferMode
        ? "transfer"
        : "adjustment";
    const scopedRows = rows.filter(
      memo =>
        (memo.classification ??
          classifyMemo({ type: memo.type, notes: memo.notes })) ===
        wantedClassification
    );
    return filterMemos(scopedRows, {
      general: memoGeneralSearch,
      financialNumber: memoFinancialSearch,
      serialNumber: memoSerialSearch,
    });
  }, [
    inbound,
    inboundEntry,
    memoFinancialSearch,
    memoGeneralSearch,
    memoSerialSearch,
    rows,
    transferMode,
  ]);
  const utils = trpc.useUtils();
  const canCreate =
    isAuthenticated &&
    ["data_entry", "warehouse_keeper", "admin"].includes(user?.role ?? "user");
  const canCreateParty =
    isAuthenticated &&
    ["data_entry", "warehouse_keeper", "reviewer", "admin"].includes(
      user?.role ?? "user"
    );
  const canCreateMaterial = isAuthenticated && user?.role === "admin";
  const memoListPath = inbound
    ? inboundEntry
      ? "/entry"
      : "/inbound"
    : transferMode
      ? "/transfer"
      : "/outbound";
  const clearForm = () => {
    setMemoNumber("");
    setWarehouseId(
      !canChooseWarehouse && assignedWarehouseId
        ? String(assignedWarehouseId)
        : ""
    );
    setPartyId("");
    setDestinationWarehouseId("");
    setExternalInstall(false);
    setRemovedItems([]);
    setFolderNumber("");
    setOrderNumber("");
    setOrderDate("");
    setInvoiceNumber("");
    setInvoiceDate("");
    setReferenceNumber("");
    setOutboundClassification("adjustment");
    setMaterialSearch("");
    setMemoGeneralSearch("");
    setMemoFinancialSearch("");
    setMemoSerialSearch("");
    setShowAllMaterials(false);
    setLines([emptyLine()]);
  };
  useEffect(() => {
    if (!canCreate) return;
    const params = new URLSearchParams(window.location.search);
    const createNew = params.get("newMemo") === "1";
    const editId = params.get("editMemo");
    if (!createNew && editId === null) return;

    if (createNew) {
      setEditTargetId(null);
      clearForm();
      setOpen(true);
    } else {
      const parsedEditId = Number(editId);
      if (!Number.isInteger(parsedEditId) || parsedEditId < 0) return;
      setEditTargetId(parsedEditId);
      setOpen(true);
    }
    window.history.replaceState(
      window.history.state,
      "",
      window.location.pathname
    );
  }, [canCreate]);
  const closeEditor = () => {
    const currentEditId = editTargetId;
    setOpen(false);
    setEditTargetId(null);
    clearForm();
    setLocation(
      currentEditId !== null ? `/memos/${currentEditId}` : memoListPath
    );
  };
  const createMutation = trpc.memos.create.useMutation({
    onSuccess: async result => {
      setOpen(false);
      clearForm();
      await utils.memos.list.invalidate({ type: kind });
      await utils.memos.nextSerialNumber.invalidate();
      await utils.memos.previewNextSerialNumber.invalidate();
      await utils.memos.nextMemoId.invalidate();
      await utils.memos.previewNextMemoId.invalidate();
      toast.success("تم إنشاء المذكرة وترحيل حركتها إلى المخزون بنجاح.");
      setLocation(`/memos/${result.id}`);
    },
    onError: error => toast.error(error.message || "تعذر إنشاء المذكرة."),
  });
  const updateMutation = trpc.memos.update.useMutation({
    onSuccess: async () => {
      const updatedId = editTargetId;
      setOpen(false);
      setEditTargetId(null);
      clearForm();
      await utils.memos.list.invalidate({ type: kind });
      if (updatedId !== null) {
        await Promise.all([
          utils.memos.details.invalidate({ id: updatedId }),
          utils.memos.previewDetails.invalidate({ id: updatedId }),
        ]);
      }
      toast.success("تم تعديل المذكرة وتحديث المعاينة.");
      if (updatedId !== null) setLocation(`/memos/${updatedId}`);
      else setLocation(memoListPath);
    },
    onError: error => toast.error(error.message || "تعذر تعديل المذكرة."),
  });
  const updateLine = (index: number, update: Partial<Line>) =>
    setLines(current =>
      current.map((line, row) =>
        row === index ? { ...line, ...update } : line
      )
    );
  const selectMaterial = (id: number) => {
    const selectedMaterial = materials.find(material => material.id === id);
    const selectedMaterialDetails = selectedMaterial
      ? {
          materialId: String(id),
          materialName: selectedMaterial.name,
          materialUnit: selectedMaterial.unit,
          materialCode: selectedMaterial.code,
          materialNotes: selectedMaterial.description ?? "",
        }
      : { materialId: String(id) };
    setLines(current => {
      const requestedLine =
        pickerLine !== null && !current[pickerLine]?.materialId
          ? pickerLine
          : -1;
      const emptyLineIndex = current.findIndex(line => !line.materialId);
      const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
      if (targetLine >= 0)
        return current.map((line, index) =>
          index === targetLine ? { ...line, ...selectedMaterialDetails } : line
        );
      return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
    });
    setPickerLine(null);
    setMaterialSearch("");
  };
  const addCreatedMaterial = (material: {
    id: number;
    code: string;
    name: string;
    unit: string;
  }) => {
    const selectedMaterialDetails = {
      materialId: String(material.id),
      materialName: material.name,
      materialUnit: material.unit,
      materialCode: material.code,
      materialNotes: "",
    };
    setLines(current => {
      const requestedLine =
        pickerLine !== null && !current[pickerLine]?.materialId
          ? pickerLine
          : -1;
      const emptyLineIndex = current.findIndex(line => !line.materialId);
      const targetLine = requestedLine >= 0 ? requestedLine : emptyLineIndex;
      if (targetLine >= 0)
        return current.map((line, index) =>
          index === targetLine ? { ...line, ...selectedMaterialDetails } : line
        );
      return [...current, { ...emptyLine(), ...selectedMaterialDetails }];
    });
    setPickerLine(null);
    setMaterialSearch("");
  };
  const openQuickMaterial = () => {
    if (!canCreateMaterial) {
      toast.error("لا تملك صلاحية إضافة مادة جديدة.");
      return;
    }
    setQuickMaterialOpen(true);
  };
  const requestQuickMaterial = (name: string) => {
    const normalizedName = name.trim();
    if (!normalizedName) return;
    materialSearchEnterRef.current = true;
    setMaterialSearch(normalizedName);
    const matchingMaterials = filterMaterials(materials, {
      general: normalizedName,
    });
    if (matchingMaterials.length > 0) return;
    openQuickMaterial();
  };
  const priceAllowed =
    memoClassificationHasPrice(draftClassification) ||
    (draftClassification === "transfer" && externalInstall);
  const savedRemoved = trpc.memoImports.removedItems.useQuery(
    { memoId: editTargetId ?? 0 },
    { enabled: editTargetId !== null }
  );
  useEffect(() => {
    if (editTargetId !== null && savedRemoved.data)
      setRemovedItems(savedRemoved.data.map((item: { materialId: number; name: string; quantity: string; condition: string }) => ({
        materialId: item.materialId,
        name: item.name,
        quantity: Number(item.quantity),
        condition: item.condition === "تالف" ? "تالف" : "منسق",
      })));
  }, [editTargetId, savedRemoved.data]);
  const hasFinancialNumber =
    (inbound && !inboundEntry) ||
    (!inbound && draftClassification === "transfer");
  useEffect(() => {
    const memo = editQuery.data;
    if (editTargetId === null || !memo) return;
    if (!inbound && !transferMode)
      setOutboundClassification(
        classifyMemo({ type: memo.type, notes: memo.notes }) === "transfer"
          ? "transfer"
          : "adjustment"
      );
    setMemoNumber(memo.memoNumber);
    setWarehouseId(String(memo.warehouseId ?? ""));
    setPartyId(memo.partyId ? String(memo.partyId) : "");
    setDestinationWarehouseId(memo.destinationWarehouseId ? String(memo.destinationWarehouseId) : "");
    setMemoDate(new Date(memo.memoDate).toISOString().slice(0, 10));
    setExternalInstall(
      /تركيب خارجي/.test(memo.notes ?? "") || memo.items.some(item => Number(item.unitPrice) > 0)
    );
    setFolderNumber(memo.folderNumber ?? "");
    setOrderNumber(memo.orderNumber ?? "");
    setOrderDate(
      memo.orderDate ? new Date(memo.orderDate).toISOString().slice(0, 10) : ""
    );
    setInvoiceNumber(memo.invoiceNumber ?? "");
    setInvoiceDate(
      memo.invoiceDate
        ? new Date(memo.invoiceDate).toISOString().slice(0, 10)
        : ""
    );
    setReferenceNumber(memo.referenceNumber ?? "");

    setLines(
      memo.items.map(item => ({
        materialId: String(item.materialId),
        quantity: String(Number(item.quantity)),
        unitPrice: item.unitPrice ? String(item.unitPrice) : "",
        materialName: item.name,
        materialUnit: item.unit,
        materialCode: item.code,
        materialNotes: item.notes ?? "",
      }))
    );
  }, [editQuery.data, editTargetId, inbound, transferMode]);
  useEffect(() => {
    if (!priceAllowed)
      setLines(current =>
        current.some(line => line.unitPrice)
          ? current.map(line => ({ ...line, unitPrice: "" }))
          : current
      );
  }, [priceAllowed]);
  useEffect(() => {
    if (!open) return;
    if (!canChooseWarehouse) {
      if (assignedWarehouseId) setWarehouseId(String(assignedWarehouseId));
      return;
    }
    const currentWarehouse =
      entities?.warehouses.find(warehouse =>
        warehouse.name.trim().includes("المستودع المركزي")
      ) ??
      entities?.warehouses.find(warehouse =>
        warehouse.name.trim().includes("مركز الحاسب")
      ) ??
      entities?.warehouses.find(
        warehouse => warehouse.isActive && warehouse.kind === "central"
      ) ??
      entities?.warehouses.find(warehouse => warehouse.isActive);
    if (currentWarehouse)
      setWarehouseId(current => current || String(currentWarehouse.id));
  }, [
    assignedWarehouseId,
    canChooseWarehouse,
    entities?.warehouses,
    open,
  ]);
  useEffect(() => {
    if (!open || editTargetId !== null) return;
    if (automaticSerialNumber)
      setMemoNumber(
        nextSerialNumber && Number(nextSerialNumber) <= MEMOS_PER_FOLDER
          ? nextSerialNumber
          : ""
      );
    else if (previousAutomaticSerialMode.current) setMemoNumber("");
    previousAutomaticSerialMode.current = automaticSerialNumber;
  }, [automaticSerialNumber, editTargetId, nextSerialNumber, open]);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (materialSearchEnterRef.current) {
      materialSearchEnterRef.current = false;
      return;
    }
    const invalidQuantity = lines.some(
      line =>
        line.materialId &&
        (!/^\d+(?:[.,]\d+)?$/.test(line.quantity.trim()) ||
          Number(line.quantity.replace(",", ".")) <= 0)
    );
    if (invalidQuantity) {
      toast.error("أدخل كمية موجبة صحيحة أو عشرية مثل 1 أو 3.5.");
      return;
    }
    if (stockErrors.length > 0) {
      toast.error(stockErrors[0].message);
      return;
    }
    const items = lines
      .map(line => ({
        materialId: Number(line.materialId),
        quantity: Number(line.quantity.replace(",", ".")),
        unitPrice:
          priceAllowed && line.unitPrice ? Number(line.unitPrice) : undefined,
        notes: line.materialNotes?.trim() || undefined,
      }))
      .filter(item => item.materialId > 0 && item.quantity > 0);
    const normalizedMemoNumber = memoNumber.trim();
    const normalizedFinancialNumber = referenceNumber.trim();
    if (!warehouseId || !normalizedMemoNumber || !folderNumber.trim()) {
      toast.error("أدخل الرقم التسلسلي ورقم المجلد واختر المستودع.");
      return;
    }
    if (
      automaticSerialNumber &&
      (!/^\d+$/.test(normalizedMemoNumber) ||
        Number(normalizedMemoNumber) < 1 ||
        Number(normalizedMemoNumber) > MEMOS_PER_FOLDER)
    ) {
      toast.error(`يجب أن يكون الرقم المتسلسل بين 1 و${MEMOS_PER_FOLDER}.`);
      return;
    }
    const requiredPageCount = Math.max(
      1,
      Math.ceil(items.length / MEMO_PRINT_ROWS_PER_PAGE)
    );
    if (
      Number(normalizedMemoNumber) + requiredPageCount - 1 >
      MEMOS_PER_FOLDER
    ) {
      toast.error(
        `المذكرة تحتاج إلى ${requiredPageCount} صفحات، ولا تكفي أرقام الصفحات المتبقية في هذا المجلد.`
      );
      return;
    }
    if (hasFinancialNumber && !normalizedFinancialNumber) {
      toast.error("أدخل الرقم المالي يدويًا.");
      return;
    }
    const duplicate = rows.find(
      memo =>
        !automaticSerialNumber &&
        memo.id !== editTargetId &&
        memo.memoNumber.trim() === normalizedMemoNumber
    );
    if (duplicate) {
      toast.error(
        `رقم المذكرة ${normalizedMemoNumber} موجود مسبقًا في السجل. استخدم زر المعاينة للسجل الموجود بدل إنشاء نسخة مكررة.`
      );
      return;
    }
    if (!items.length) {
      if (canCreateMaterial) openQuickMaterial();
      else toast.error("اختر مادة واحدة على الأقل مع كمية صحيحة.");
      return;
    }
    const warehouseRecipient =
      kind === "outbound" && Boolean(destinationWarehouseId);
    const mutationInput = {
      type: kind,
      classification: draftClassification,
      memoNumber: normalizedMemoNumber,
      memoDate: new Date(`${memoDate}T00:00:00`),
      warehouseId: Number(warehouseId),
      partyId: !warehouseRecipient && partyId ? Number(partyId) : undefined,
      destinationWarehouseId: warehouseRecipient ? Number(destinationWarehouseId) : undefined,
      folderNumber: folderNumber.trim(),
      orderNumber: orderNumber || undefined,
      orderDate: orderDate ? new Date(`${orderDate}T00:00:00`) : undefined,
      invoiceNumber: hasFinancialNumber ? invoiceNumber.trim() || undefined : undefined,
      invoiceDate: hasFinancialNumber && invoiceDate
        ? new Date(`${invoiceDate}T00:00:00`)
        : undefined,
      referenceNumber: hasFinancialNumber ? normalizedFinancialNumber : undefined,
      notes: `${memoClassificationLabel(draftClassification)} — ${draftClassification === "transfer" ? (externalInstall ? "تركيب خارجي بسعر" : "تركيب داخلي بلا سعر") : memoClassificationDescription(draftClassification)}`,
      items,
      // عند التعديل لا تُرسل قبل تحميل المحفوظ حتى لا تُمسح
      removedItems:
        draftClassification === "transfer" && (editTargetId === null || savedRemoved.isSuccess)
          ? removedItems.map(({ name, ...item }) => item)
          : undefined,
    };
    if (editTargetId !== null)
      updateMutation.mutate({ id: editTargetId, ...mutationInput });
    else createMutation.mutate(mutationInput);
  };
  const includeInvoiceFields = hasFinancialNumber;
  const transferWarehouseOptions = inbound
    ? []
    : (transferDestinations ?? []).filter(warehouse => warehouse.id !== Number(warehouseId));
  const fields = [
    ["الرقم المتسلسل", memoNumber, setMemoNumber, "text"],
    ...(hasFinancialNumber
      ? ([
          ["الرقم المالي", referenceNumber, setReferenceNumber, "text"],
        ] as const)
      : []),
    ["التاريخ", memoDate, setMemoDate, "date"],
    ["المستودع", warehouseId, setWarehouseId, "warehouse"],
    [
      !inbound && draftClassification === "transfer"
        ? "الجهة / المورد / المستودع"
        : "الجهة / المورد",
      partyId,
      setPartyId,
      "party",
    ],
    ["رقم المجلد", folderNumber, setFolderNumber, "text"],
    ["رقم الطلب", orderNumber, setOrderNumber, "text"],
    ["تاريخ الطلب", orderDate, setOrderDate, "date"],
    ...(includeInvoiceFields
      ? ([
          ["رقم الفاتورة", invoiceNumber, setInvoiceNumber, "text"],
          ["تاريخ الفاتورة", invoiceDate, setInvoiceDate, "date"],
        ] as const)
      : []),
  ] as const;
  const allowedPartyTypes =
    inbound && !inboundEntry
      ? ["supplier", "both"]
      : ["recipient", "internal", "both"];
  const partyTypeLabel = (type: string) =>
    type === "supplier"
      ? "مورد / مسلم"
      : type === "recipient"
        ? "موظف / مستلم"
        : type === "internal"
          ? "موظف"
          : "مورد ومستلم";
  const activePickerLine = pickerLine ?? 0;
  if (false && open)
    return (
      <div className="memo-page mx-auto max-w-[1500px]" dir="rtl">
        <form
          className="flex min-h-[calc(100vh-2rem)] flex-col overflow-hidden rounded-xl border border-[#86cef0] bg-[#f7fdff] shadow-xl"
          onSubmit={submit}
        >
          <header className="legacy-hero-sky flex shrink-0 items-center justify-between border-b-4 border-[#e34b34] p-4 text-white">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <h1 className="text-xl font-extrabold">
                  {inbound
                    ? "مذكرة استلام"
                    : transferMode
                      ? "إنشاء محضر تركيب وتنسيق"
                      : "إنشاء مذكرة تسليم "}
                </h1>
                <p className="mt-1 text-xs text-white/85">
                  أدخل بيانات الرأس، ثم اختر الجهة والمواد قبل الحفظ.
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="border-white/65 bg-white/10 text-white hover:bg-white/20"
            >
              عودة إلى السجل
            </Button>
          </header>
          <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
            <section className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5">
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  رقم المذكرة
                </Label>
                <Input
                  value={nextMemoId ? String(nextMemoId) : "جار التوليد…"}
                  disabled
                  className="mt-1.5 h-9 border-[#b8ddeb] disabled:bg-slate-100 disabled:text-slate-800"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  الرقم المتسلسل
                </Label>
                <Input
                  required
                  value={memoNumber}
                  onChange={event => setMemoNumber(event.target.value)}
                  readOnly={automaticSerialNumber}
                  title={
                    automaticSerialNumber
                      ? "يُولّد تلقائياً حسب نوع المذكرة ورقم المجلد"
                      : "أدخل الرقم يدوياً لهذا النوع من المذكرات"
                  }
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
                <p className="mt-1 text-[10px] text-[#4b7792]">
                  {automaticSerialNumber ? "تلقائي حسب رقم المجلد" : "إدخال يدوي"}
                </p>
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">التاريخ</Label>
                <Input
                  required
                  type="date"
                  value={memoDate}
                  onChange={event => setMemoDate(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">المستودع</Label>
                <select
                  required
                  disabled={!canChooseWarehouse}
                  className="mt-1.5 h-9 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold"
                  value={warehouseId}
                  onChange={event => setWarehouseId(event.target.value)}
                >
                  <option value="">اختر المستودع</option>
                  {entities?.warehouses.map(warehouse => (
                    <option key={warehouse.id} value={warehouse.id}>
                      {warehouse.name}
                    </option>
                  ))}
                </select>
                {!canChooseWarehouse && (
                  <p className="mt-1 text-[10px] text-[#4b7792]">
                    المستودع محدد حسب حسابك، وتغييره متاح للمدير فقط.
                  </p>
                )}
                {!canChooseWarehouse && (
                  <p className="mt-1 text-[10px] text-[#4b7792]">
                    المستودع محدد حسب إسناد حسابك، وتغييره متاح للمدير فقط.
                  </p>
                )}
              </div>
              <div className="bg-white/95 p-2">
                <MemoPartyPicker
                  value={partyId}
                  onChange={setPartyId}
                  canCreate={canCreateParty}
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">رقم المجلد</Label>
                <Input
                  value={folderNumber}
                  onChange={event => setFolderNumber(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">رقم الطلب</Label>
                <Input
                  value={orderNumber}
                  onChange={event => setOrderNumber(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  تاريخ الطلب
                </Label>
                <Input
                  type="date"
                  value={orderDate}
                  onChange={event => setOrderDate(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  رقم الفاتورة
                </Label>
                <Input
                  value={invoiceNumber}
                  onChange={event => setInvoiceNumber(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  تاريخ الفاتورة
                </Label>
                <Input
                  type="date"
                  value={invoiceDate}
                  onChange={event => setInvoiceDate(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
              <div className="bg-white/95 p-2">
                <Label className="text-[11px] text-[#4b7792]">
                  الرقم المالي
                </Label>
                <Input
                  value={referenceNumber}
                  onChange={event => setReferenceNumber(event.target.value)}
                  className="mt-1.5 h-9 border-[#b8ddeb]"
                />
              </div>
            </section>
            <section className="grid min-h-[420px] flex-1 gap-3 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="flex min-h-0 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
                <div className="flex shrink-0 items-center justify-between gap-3 bg-[#eaf8fe] px-4 py-3">
                  <div>
                    <h2 className="font-extrabold text-[#07518e]">
                      مواد المذكرة
                    </h2>
                    <p className="mt-0.5 text-xs text-[#4b7792]">
                      تظهر كل مادة تضيفها كسطر مستقل.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setLines(current => [...current, emptyLine()]);
                      setPickerLine(lines.length);
                    }}
                  >
                    <Plus className="ml-1 h-4 w-4" />
                    إضافة مادة
                  </Button>
                </div>
                <div className="memo-items-scroll min-h-0 flex-1 overflow-auto">
                  <table
                    className={`w-full ${priceAllowed ? "min-w-[1000px]" : "min-w-[850px]"} text-right`}
                  >
                    <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
                      <tr>
                        <th className="px-3 py-2">تسلسل</th>
                        <th className="px-3 py-2">الرمز</th>
                        <th className="px-3 py-2">اسم المادة</th>
                        <th className="px-3 py-2">ملاحظات المادة</th>
                        <th className="px-3 py-2">الوحدة</th>
                        <th className="px-3 py-2">الكمية</th>
                        {priceAllowed && <th className="px-3 py-2">السعر</th>}
                        <th className="px-3 py-2">إجراء</th>
                      </tr>
                    </thead>
                    <tbody>
                      {lines.map((line, index) => {
                        const material = materials.find(
                          item => item.id === Number(line.materialId)
                        );
                        return (
                          <tr key={index} className="border-t border-[#d9eff9]">
                            <td className="px-3 py-2 text-sm">{index + 1}</td>
                            <td className="px-3 py-2 text-sm text-muted-foreground">
                              {displayCode(material?.code)}
                            </td>
                            <td className="px-3 py-2">
                              <Button
                                type="button"
                                variant="ghost"
                                className="h-8 px-1 text-[#07518e]"
                                onClick={() => setPickerLine(index)}
                              >
                                <PackageSearch className="ml-1 h-4 w-4" />
                                {material?.name || "اضغط لاختيار مادة"}
                              </Button>
                            </td>
                            <td className="min-w-[220px] px-3 py-2">
                              <Input
                                className="h-8"
                                value={
                                  line.materialNotes ??
                                  material?.description ??
                                  ""
                                }
                                onChange={event =>
                                  updateLine(index, {
                                    materialNotes: event.target.value,
                                  })
                                }
                                placeholder="أدخل ملاحظات المادة"
                              />
                            </td>
                            <td className="px-3 py-2 text-sm">
                              {material?.unit || ""}
                            </td>
                            <td className="px-3 py-2">
                              <Input
                                required
                                type="number"
                                min="1"
                                step="1"
                                inputMode="numeric"
                                className="h-8 w-28"
                                onWheel={event => event.currentTarget.blur()}
                                onKeyDown={event => {
                                  if ([".", ",", "e", "E", "-", "+"].includes(event.key)) event.preventDefault();
                                }}
                                value={line.quantity}
                                onChange={event =>
                                  updateLine(index, {
                                    quantity: event.target.value.replace(/\D.*$/, ""),
                                  })
                                }
                              />
                            </td>
                            {priceAllowed && (
                              <td className="px-3 py-2">
                                <Input
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  className="h-8 w-28"
                                  onWheel={event => event.currentTarget.blur()}
                                  value={line.unitPrice}
                                  onChange={event =>
                                    updateLine(index, {
                                      unitPrice: event.target.value,
                                    })
                                  }
                                />
                              </td>
                            )}
                            <td className="px-3 py-2">
                              {lines.length > 1 && (
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() =>
                                    setLines(current =>
                                      current.filter((_, row) => row !== index)
                                    )
                                  }
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
              <aside className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]">
                <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
                  <h2 className="font-extrabold text-[#07518e]">بحث المواد</h2>
                  <p className="mt-1 text-xs text-[#4b7792]">
                    إذا لم تظهر نتيجة، اضغط Enter لإضافة المادة الجديدة.
                  </p>
                  <div className="relative mt-3">
                    <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      autoFocus
                      className="h-9 pr-9"
                      value={materialSearch}
                      onChange={event => setMaterialSearch(event.target.value)}
                      onKeyDown={event => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          requestQuickMaterial(event.currentTarget.value);
                        }
                      }}
                      placeholder="بحث عام بالاسم أو الرمز"
                    />
                  </div>
                </div>
                <div className="min-h-0 flex-1 overflow-auto p-2">
                  {filteredMaterials.map(material => (
                    <button
                      key={material.id}
                      type="button"
                      onClick={() => selectMaterial(material.id)}
                      className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
                    >
                      <span className="truncate text-xs font-bold text-[#07518e]">
                        {material.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {displayCode(material.code)}
                      </span>
                    </button>
                  ))}
                  {materialSearch.trim() &&
                    !materialQueryIsFetching &&
                    filteredMaterials.length === 0 && (
                      <Button
                        type="button"
                        variant="outline"
                        onClick={openQuickMaterial}
                        className="mt-2 h-auto w-full whitespace-normal border-dashed border-[#86cef0] py-3 text-[#07518e]"
                      >
                        إضافة مادة جديدة باسم «{materialSearch.trim()}»
                      </Button>
                    )}
                </div>
              </aside>
            </section>
            <footer className="flex shrink-0 justify-end gap-2">
              <Button type="button" variant="outline" onClick={closeEditor}>
                إلغاء
              </Button>
              <Button
                disabled={createMutation.isPending || updateMutation.isPending}
                style={{ backgroundColor: accent }}
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "جار الحفظ…"
                  : editTargetId !== null
                    ? "حفظ التعديل"
                    : "إنشاء المذكرة"}
              </Button>
            </footer>
          </div>
        </form>
        <MemoQuickMaterialDialog
          open={quickMaterialOpen}
          onOpenChange={setQuickMaterialOpen}
          initialName={materialSearch}
          onMaterialCreated={addCreatedMaterial}
        />
      </div>
    );
  return (
    <div
      className="memo-page mx-auto max-w-[1480px] space-y-6"
      data-inbound-mode={inbound ? inboundMode : undefined}
      dir="rtl"
    >
      <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold" style={{ color: accent }}>
            {inbound
              ? inboundEntry
                ? "إدخال المواد المُعادة"
                : "توريد واستلام"
              : transferMode
                ? "محضر تركيب وتنسيق"
                : "صرف وتسليم"}
          </p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight">
            {inbound
              ? inboundEntry
                ? "مذكرات الإدخال"
                : "مذكرات الاستلام"
              : transferMode
                ? "محضر تركيب وتنسيق"
                : "مذكرات التسليم"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            افتح أي صف لاستعراض المذكرة؛ الإجراءات متاحة من داخل تفاصيلها.
          </p>
        </div>
        {canCreate && (
          <Dialog
            open={open}
            onOpenChange={nextOpen => {
              if (nextOpen) setOpen(true);
              else closeEditor();
            }}
          >
            <DialogContent
              dir="rtl"
              className="memo-editor-dialog flex h-[calc(100vh-1rem)] w-[calc(100vw-1rem)] max-h-none max-w-[1500px] flex-col overflow-hidden border-[#86cef0] p-0"
            >
              <DialogHeader className="legacy-hero-sky shrink-0 border-b-4 border-[#e34b34] p-4 text-white">
                <div className="flex items-center justify-between gap-3">
                  <DialogTitle className="flex items-center gap-3 text-right text-xl">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/40 bg-white/10">
                      <Icon className="h-5 w-5" />
                    </span>
                    {inbound
                      ? inboundEntry
                        ? "مذكرة إدخال"
                        : "مذكرة استلام"
                      : transferMode
                        ? "محضر تركيب وتنسيق"
                        : " مذكرة تسليم "}
                  </DialogTitle>
                  <DialogDescription className="sr-only">
                    نموذج إنشاء أو تعديل المذكرة وموادها.
                  </DialogDescription>
                  <Button
                    form="memo-form"
                    type="submit"
                    disabled={
                      createMutation.isPending || updateMutation.isPending
                    }
                    style={{ backgroundColor: accent }}
                  >
                    {createMutation.isPending || updateMutation.isPending
                      ? "جار الحفظ…"
                      : editTargetId !== null
                        ? "حفظ التعديل"
                        : "إنشاء المذكرة"}
                  </Button>
                </div>
              </DialogHeader>
              <form
                id="memo-form"
                className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden p-4"
                onSubmit={submit}
              >
                {/* تم تعديل الشبكة لتكون أكثر إحكاماً وتقليل المسافات */}
                <div className="grid shrink-0 gap-px overflow-hidden rounded-xl border border-[#bce2f3] bg-[#bce2f3] md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6">
                  {fields.map(([label, value, setValue, type]) => (
                    <div key={label} className="bg-white/95 p-1.5">
                      <Label className="text-[11px] text-[#4b7792]">
                        {label}
                      </Label>
                      {type === "warehouse" ? (
                        <select
                          required
                          disabled={!inboundEntry}
                          className="mt-1 h-8 w-full rounded-md border border-[#b8ddeb] bg-white px-2 text-sm font-semibold disabled:bg-slate-100 disabled:text-slate-700"
                          value={value}
                          onChange={event => setValue(event.target.value)}
                        >
                          <option value="">اختر المستودع</option>
                          {entities?.warehouses.map(warehouse => (
                            <option key={warehouse.id} value={warehouse.id}>
                              {warehouse.name}
                            </option>
                          ))}
                        </select>
                      ) : type === "party" ? (
                        <MemoPartyPicker
                          value={value}
                          onChange={nextValue => {
                            setValue(nextValue);
                            setDestinationWarehouseId("");
                          }}
                          canCreate={canCreateParty}
                          warehouses={transferWarehouseOptions}
                          selectedWarehouseId={destinationWarehouseId}
                          onSelectWarehouse={
                            !inbound
                              ? warehouseId => {
                                  setDestinationWarehouseId(warehouseId);
                                  if (warehouseId) setPartyId("");
                                }
                              : undefined
                          }
                          placeholder={
                            !inbound && draftClassification === "transfer"
                              ? "ابحث عن جهة أو مورد أو مستودع"
                              : "ابحث عن جهة أو مورد"
                          }
                        />
                      ) : (
                        <Input
                          required={
                            label === "الرقم المتسلسل" ||
                            label === "الرقم المالي"
                          }
                          readOnly={
                            label === "الرقم المتسلسل" && automaticSerialNumber
                          }
                          type={type}
                          value={value}
                          onChange={event => setValue(event.target.value)}
                          className="mt-1 h-8 border-[#b8ddeb]"
                        />
                      )}
                      {label === "الرقم المتسلسل" && (
                        <p className="mt-1 text-[10px] text-[#4b7792]">
                          {Number(nextSerialNumber) > MEMOS_PER_FOLDER
                            ? `اكتملت أرقام الصفحات حتى ${MEMOS_PER_FOLDER}. اختر رقم مجلد آخر.`
                            : `رقم أول صفحة؛ كل ${MEMO_PRINT_ROWS_PER_PAGE} مادة تستهلك رقمًا متسلسلًا.`}
                        </p>
                      )}
                      {label === "الرقم المالي" && (
                        <p className="mt-1 text-[10px] text-[#4b7792]">
                          يُدخل يدويًا ولا يرتبط بالرقم التسلسلي.
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                {draftClassification === "transfer" && !inbound && (
                  <div className="flex shrink-0 items-center gap-4 text-sm font-bold text-[#07518e]">
                    <span>نوع التركيب:</span>
                    <label className="flex items-center gap-1">
                      <input type="radio" checked={!externalInstall} onChange={() => setExternalInstall(false)} />
                      داخلي (بلا سعر)
                    </label>
                    <label className="flex items-center gap-1">
                      <input type="radio" checked={externalInstall} onChange={() => setExternalInstall(true)} />
                      خارجي (بسعر)
                    </label>
                  </div>
                )}
                {draftClassification === "transfer" && !inbound && editTargetId === null && (
                  <ImportFromReceipt
                    key={warehouseId}
                    warehouseId={Number(warehouseId)}
                    onImport={(imported, header) => {
                      const day = (value: Date | string | null) =>
                        value ? new Date(value).toLocaleDateString("en-CA") : "";
                      setPartyId(header.partyId ? String(header.partyId) : "");
                      setDestinationWarehouseId("");
                      setMemoDate(day(header.memoDate));
                      setFolderNumber(header.folderNumber ?? "");
                      setOrderNumber(header.orderNumber ?? "");
                      setOrderDate(day(header.orderDate));
                      setInvoiceNumber(header.invoiceNumber ?? "");
                      setInvoiceDate(day(header.invoiceDate));
                      setReferenceNumber(header.referenceNumber ?? "");
                      setLines(imported.map(item => ({
                        materialId: String(item.materialId),
                        quantity: String(Number(item.quantity)),
                        unitPrice: "",
                        materialName: item.name,
                        materialUnit: item.unit,
                        materialCode: item.code,
                        materialNotes: item.notes ?? "",
                      })));
                    }}
                  />
                )}
                {draftClassification === "transfer" && !inbound && (
                  <div className="shrink-0">
                    <RemovedItemsSection key={String(editTargetId)} materials={materials} items={removedItems} onChange={setRemovedItems} />
                  </div>
                )}
                <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
                  <Badge className="border-0 bg-[#e9f8ff] px-3 py-1.5 text-[#07518e] hover:bg-[#e9f8ff]">
                    {inbound
                      ? "مذكرة إدخال"
                      : transferMode
                        ? "محضر تركيب وتنسيق"
                        : "مذكرة تسليم"}
                  </Badge>
                </div>
                <div className="grid min-h-[360px] flex-none gap-3 xl:grid-cols-[minmax(0,1fr)_320px]">
                  <div className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-xl border-2 border-[#86cef0] bg-white">
                    <div className="flex shrink-0 flex-col gap-2 bg-[#eaf8fe] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="font-extrabold text-[#07518e]">
                          مواد المذكرة
                        </h3>
                        <p className="mt-0.5 text-xs text-[#4b7792]">
                          تظهر المواد المختارة هنا مباشرة، ويمكن تمرير القائمة
                          عند زيادة المواد.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setLines(current => [...current, emptyLine()]);
                          setPickerLine(lines.length);
                        }}
                      >
                        <Plus className="ml-1 h-4 w-4" />
                        إضافة مادة
                      </Button>
                    </div>
                    <div className="memo-items-scroll min-h-0 flex-1 basis-0 overflow-y-auto overflow-x-auto overscroll-contain bg-white">
                      <table
                        className={`w-full ${priceAllowed ? "min-w-[800px]" : "min-w-[650px]"} text-right`}
                      >
                        <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
                          <tr>
                            <th className="px-3 py-2">تسلسل</th>
                            <th className="px-3 py-2">الرمز</th>
                            <th className="px-3 py-2">اسم المادة</th>
                            <th className="px-3 py-2">ملاحظات المادة</th>
                            <th className="px-3 py-2">الوحدة</th>
                            <th className="px-3 py-2">الكمية</th>
                            {priceAllowed && (
                              <th className="px-3 py-2">السعر</th>
                            )}
                            <th className="px-3 py-2">إجراء</th>
                          </tr>
                        </thead>
                        <tbody>
                          {lines.length === 0 ? (
                            <tr>
                              <td
                                colSpan={priceAllowed ? 7 : 6}
                                className="h-28 px-3 py-8 text-center text-sm font-semibold text-[#4b7792]"
                              >
                                لم تتم إضافة أي مادة بعد. اختر «إضافة مادة» ثم
                                اضغط على مادة من لوحة البحث.
                              </td>
                            </tr>
                          ) : (
                            lines.map((line, index) => {
                              const material = materials.find(
                                item => item.id === Number(line.materialId)
                              );
                              return (
                                <tr
                                  key={index}
                                  className="border-t border-[#d9eff9]"
                                >
                                  <td className="px-3 py-2 text-sm">
                                    {index + 1}
                                  </td>
                                  <td className="px-3 py-2 text-sm text-muted-foreground">
                                    {displayCode(material?.code)}
                                  </td>
                                  <td className="px-3 py-2">
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      className="h-8 px-1 text-[#07518e]"
                                      onClick={() => setPickerLine(index)}
                                    >
                                      <PackageSearch className="ml-1 h-4 w-4" />
                                      {material?.name || "اضغط لاختيار مادة"}
                                    </Button>
                                  </td>
                                  {/* تم إزالة التكرار هنا (كان هناك حقلان للملاحظات) */}
                                  <td className="min-w-[220px] px-3 py-2">
                                    <Input
                                      className="h-8"
                                      value={
                                        line.materialNotes ??
                                        material?.description ??
                                        ""
                                      }
                                      onChange={event =>
                                        updateLine(index, {
                                          materialNotes: event.target.value,
                                        })
                                      }
                                      placeholder="أدخل ملاحظات المادة"
                                    />
                                  </td>
                                  <td className="px-3 py-2 text-sm">
                                    {material?.unit || ""}
                                  </td>
                                  <td className="px-3 py-2">
                                    <Input
                                      required
                                      type="number"
                                      min="1"
                                      step="1"
                                      inputMode="numeric"
                                      pattern="[0-9]*"
                                      className="h-8 w-28"
                                      onWheel={event => event.currentTarget.blur()}
                                      onKeyDown={event => {
                                        if ([".", ",", "e", "E", "-", "+"].includes(event.key)) event.preventDefault();
                                      }}
                                      value={line.quantity}
                                      onChange={event =>
                                        updateLine(index, {
                                          quantity: event.target.value.replace(/\D.*$/, ""),
                                        })
                                      }
                                    />
                                    {stockErrorByLine.has(index) && (
                                      <p className="mt-1 max-w-[220px] text-xs font-semibold text-destructive">
                                        {stockErrorByLine.get(index)}
                                      </p>
                                    )}
                                  </td>
                                  {priceAllowed && (
                                    <td className="px-3 py-2">
                                      <Input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        className="h-8 w-28"
                                        onWheel={event => event.currentTarget.blur()}
                                        value={line.unitPrice}
                                        onChange={event =>
                                          updateLine(index, {
                                            unitPrice: event.target.value,
                                          })
                                        }
                                      />
                                    </td>
                                  )}
                                  <td className="px-3 py-2">
                                    {lines.length > 1 && (
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() =>
                                          setLines(current =>
                                            current.filter(
                                              (_, row) => row !== index
                                            )
                                          )
                                        }
                                      >
                                        <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  <aside
                    className="flex min-h-[320px] min-h-0 flex-col overflow-hidden rounded-xl border border-[#bce2f3] bg-[#f7fdff]"
                    aria-label="البحث عن مادة"
                  >
                    <div className="shrink-0 border-b border-[#bce2f3] bg-[#eaf8fe] p-3">
                      <h3 className="font-extrabold text-[#07518e]">
                        بحث المواد
                      </h3>
                      <p className="mt-1 text-xs text-[#4b7792]">
                        اختر مادة لإضافتها، أو اكتب اسم مادة غير موجودة واضغط
                        Enter لإنشائها.
                      </p>
                      <div className="relative mt-3">
                        <Search className="absolute right-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          className="h-9 pr-9"
                          value={materialSearch}
                          onChange={event =>
                            setMaterialSearch(event.target.value)
                          }
                          onKeyDown={event => {
                            if (event.key !== "Enter") return;
                            event.preventDefault();
                            event.stopPropagation();
                            if (
                              !materialSearch.trim() ||
                              filteredMaterials.length > 0
                            )
                              return;
                            openQuickMaterial();
                          }}
                          placeholder="بحث عام بالاسم أو الرمز"
                        />
                      </div>
                      {canCreateMaterial && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={openQuickMaterial}
                          className="mt-2 h-9 w-full border-dashed border-[#86cef0] text-[#07518e]"
                        >
                          <Plus className="ml-1 h-4 w-4" />
                          إنشاء مادة جديدة
                        </Button>
                      )}
                      {!inbound && (
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setShowAllMaterials(value => !value)}
                          className="mt-1 h-8 w-full text-xs text-[#07518e]"
                        >
                          {showAllMaterials
                            ? "عرض المواد ذات الرصيد فقط"
                            : "عرض كل المواد (مع التحقق من الرصيد)"}
                        </Button>
                      )}
                    </div>
                    <div className="min-h-0 flex-1 overflow-auto p-2">
                      {selectableMaterials.map(material => (
                        <button
                          key={material.id}
                          type="button"
                          onClick={() => selectMaterial(material.id)}
                          className="memo-material-row flex w-full items-center justify-between gap-2 rounded-md border-b border-[#d9eff9] px-2 py-2 text-right hover:bg-[#eaf8fe]"
                        >
                          <span className="truncate text-xs font-bold text-[#07518e]">
                            {material.name}
                          </span>
                          <span className="shrink-0 text-[11px] text-muted-foreground">
                            {displayCode(material.code)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </aside>
                </div>
                <div className="flex shrink-0 justify-end gap-2">
                  <Button
                    disabled={
                      createMutation.isPending || updateMutation.isPending
                    }
                    style={{ backgroundColor: accent }}
                  >
                    {createMutation.isPending || updateMutation.isPending
                      ? "جار الحفظ…"
                      : editTargetId !== null
                        ? "حفظ التعديل"
                        : inbound
                          ? "إنشاء مذكرة الاستلام"
                          : transferMode
                            ? "حفظ محضر تركيب وتنسيق"
                            : "إرسال للمراجعة"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </section>
      <Dialog
        open={pickerLine !== null}
        onOpenChange={visible => {
          if (!visible) {
            setPickerLine(null);
            setMaterialSearch("");
          }
        }}
      >
        <DialogContent
          dir="rtl"
          className="h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-h-none max-w-5xl overflow-hidden border-[#86cef0] p-0"
        >
          <DialogHeader className="shrink-0 border-b border-[#bce2f3] bg-[#effbff] px-6 py-4">
            <DialogTitle className="text-right text-xl text-[#07518e]">
              اختيار مادة للمذكرة
            </DialogTitle>
            <DialogDescription className="sr-only">
              ابحث عن مادة واخترها لإضافتها إلى سطر المذكرة.
            </DialogDescription>
            <p className="mt-1 text-xs text-[#4b7792]">
              اكتب للبحث، ثم اضغط على صف المادة فقط لإضافتها إلى البند.
            </p>
          </DialogHeader>
          <div className="p-5">
            <div className="relative">
              <Search className="absolute right-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                autoFocus
                className="pr-9"
                value={materialSearch}
                onChange={event => setMaterialSearch(event.target.value)}
                onKeyDown={event => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.stopPropagation();
                    requestQuickMaterial(event.currentTarget.value);
                  }
                }}
                placeholder="بحث عام بالاسم أو الرمز أو الباركود"
              />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[620px] text-right">
                <thead className="bg-[#dff4ff] text-xs text-[#17638d]">
                  <tr>
                    <th className="px-3 py-3">الرمز</th>
                    <th className="px-3 py-3">اسم المادة</th>
                    <th className="px-3 py-3">الوحدة</th>
                    <th className="px-3 py-3">الباركود</th>
                  </tr>
                </thead>
                <tbody>
                  {selectableMaterials.map(material => (
                    <tr
                      key={material.id}
                      tabIndex={0}
                      role="button"
                      onClick={() => selectMaterial(material.id)}
                      onKeyDown={event => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          selectMaterial(material.id);
                        }
                      }}
                      className="memo-material-row border-t border-[#d9eff9]"
                    >
                      <td className="px-3 py-3 text-sm text-muted-foreground">
                        {displayCode(material.code)}
                      </td>
                      <td className="px-3 py-3 font-bold">{material.name}</td>
                      <td className="px-3 py-3 text-sm">{material.unit}</td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">
                        {material.barcode || ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <section className="grid gap-6">
        <Card className="soft-shadow border-white/75 bg-white/85">
          <CardContent className="p-0">
            <div className="flex flex-col gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="font-extrabold">سجل المذكرات</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  البحث هنا يصفّي رأس المذكرة كاملًا، وليس موادها فقط.
                </p>
              </div>
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
                <div className="grid flex-1 gap-2 md:grid-cols-3">
                  {hasFinancialNumber && (
                    <Input
                      value={memoFinancialSearch}
                      onChange={event =>
                        setMemoFinancialSearch(event.target.value)
                      }
                      placeholder="بحث بالرقم المالي للمذكرة"
                      aria-label="بحث بالرقم المالي للمذكرة"
                    />
                  )}
                  <Input
                    value={memoSerialSearch}
                    onChange={event => setMemoSerialSearch(event.target.value)}
                    placeholder="بحث بالرقم المتسلسل للمذكرة"
                    aria-label="بحث بالرقم التسلسلي للمذكرة"
                  />
                  <Input
                    value={memoGeneralSearch}
                    onChange={event => setMemoGeneralSearch(event.target.value)}
                    placeholder="بحث عام برقم أو تاريخ أو جهة المذكرة"
                    aria-label="بحث عام في المذكرات"
                  />
                </div>
                {canCreate && (
                  <Button
                    type="button"
                    className="shrink-0"
                    style={{ backgroundColor: accent }}
                    onClick={() => {
                      setEditTargetId(null);
                      setOpen(true);
                    }}
                  >
                    <FilePlus2 className="ml-2 h-4 w-4" />
                    إنشاء مذكرة
                  </Button>
                )}
                {inboundEntry  && <IncomingTransferImport />}
        {inboundEntry && <InstallationImport />}
                {/* {inbound && !inboundEntry && <IncomingTransferImport />} */}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-right">
                <thead className="bg-slate-50/80 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">الرقم</th>
                    <th className="px-5 py-3">الجهة</th>
                    <th className="px-5 py-3">المستودع</th>
                    <th className="px-5 py-3">التاريخ</th>
                    <th className="px-5 py-3">الحالة</th>
                    <th className="px-5 py-3">عرض</th>
                  </tr>
                </thead>
                <tbody>
                  {memoRows.map(memo => (
                    <tr
                      key={memo.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`عرض المذكرة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
                      onClick={() => setLocation(`/memos/${memo.id}`)}
                      onKeyDown={event => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setLocation(`/memos/${memo.id}`);
                        }
                      }}
                      className="cursor-pointer border-t border-slate-100 text-sm hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0071ba]"
                    >
                      <td className="px-5 py-4 font-bold">
                        {displayMemoNumber(
                          memo.sourceMemoNumber,
                          memo.memoNumber
                        )}
                      </td>
                      <td className="px-5 py-4">{memo.partyName || ""}</td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {memo.warehouseName}
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {new Date(memo.memoDate).toLocaleDateString("ar")}
                      </td>
                      <td className="px-5 py-4">
                        <Badge
                          className={
                            memo.status === "approved"
                              ? "border-0 bg-[#e8f2e8] text-[#39744b]"
                              : "border-0 bg-[#fff1dc] text-[#a4650b]"
                          }
                        >
                          {statusLabel[memo.status]}
                        </Badge>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={event => {
                              event.stopPropagation();
                              setLocation(`/memos/${memo.id}`);
                            }}
                          >
                            <ClipboardCheck className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
                            عرض المذكرة
                          </Button>
                          {/* أمين السر (warehouse_keeper): شهر واحد من الإنشاء فقط */}
                          {canCreate &&
                            memo.status === "draft" &&
                            canEditMemo(user?.role, memo.createdAt) && (
                            <Button
                              variant="ghost"
                              size="sm"
                              aria-label={`تعديل المذكرة المسودة رقم ${displayMemoNumber(memo.sourceMemoNumber, memo.memoNumber)}`}
                              onClick={event => {
                                event.stopPropagation();
                                setEditTargetId(memo.id);
                                setOpen(true);
                              }}
                            >
                              <Pencil className="ml-1 h-3.5 w-3.5 text-[#17698a]" />
                              تعديل المسودة
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </section>
      <MemoQuickMaterialDialog
        open={quickMaterialOpen}
        onOpenChange={setQuickMaterialOpen}
        initialName={materialSearch}
        onMaterialCreated={addCreatedMaterial}
      />
    </div>
  );
}
