import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const layoutSource = readFileSync(new URL("../components/DashboardLayout.tsx", import.meta.url), "utf8");
const appSource = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const memoSource = readFileSync(new URL("./Memos.tsx", import.meta.url), "utf8");
const memoDetailsSource = readFileSync(new URL("./MemoDetails.tsx", import.meta.url), "utf8");
const dbSource = readFileSync(new URL("../../../server/db.ts", import.meta.url), "utf8");
const routerSource = readFileSync(new URL("../../../server/routers.ts", import.meta.url), "utf8");
const inventorySource = readFileSync(new URL("./Inventory.tsx", import.meta.url), "utf8");
const materialsSource = readFileSync(new URL("./Materials.tsx", import.meta.url), "utf8");
const partyPickerSource = readFileSync(new URL("../components/MemoPartyPicker.tsx", import.meta.url), "utf8");
const quickMaterialSource = readFileSync(new URL("../components/MemoQuickMaterialDialog.tsx", import.meta.url), "utf8");
const styleSource = readFileSync(new URL("../index.css", import.meta.url), "utf8");
const contractSource = readFileSync(new URL("../../../docs/memo-navigation-print-contract.md", import.meta.url), "utf8");

describe("تجربة قوائم التبويبات والمذكرة", () => {
  it("يخفي مؤقتًا بحث وتصفية القوائم العلوية والعبارة الداخلية مع الإبقاء على التبويبات", () => {
    expect(layoutSource).not.toContain("CommandInput");
    expect(layoutSource).not.toContain("بحث وتصفية");
    expect(layoutSource).not.toContain("عمليات {item.label}");
    expect(layoutSource).not.toContain("quickMaterials");
    expect(layoutSource).toContain("dropdownItems(item)");
    expect(layoutSource).toContain('label: "محضر تركيب وتنسيق"');
    expect(layoutSource).toContain('path: "/transfer"');
    expect(layoutSource).toContain('label: "مذكرة الإدخال"');
    expect(layoutSource).toContain('path: "/entry"');
    expect(appSource).toContain('path={"/transfer"}');
    expect(appSource).toContain('path={"/entry"}');
    expect(appSource).toContain('inboundMode="entry"');
    expect(appSource).toContain('mode="transfer"');
    expect(styleSource).toContain(".legacy-menu-tab[data-active=\"true\"]");
    expect(styleSource).toContain("prefers-reduced-motion");
  });

  it("يعرض محرر المذكرة الموسع ويختار المادة بالنقر على صفها فقط", () => {
    expect(memoSource).toContain("h-[calc(100vh-1rem)]");
    expect(memoSource).toContain("onClick={() => selectMaterial(material.id)}");
    expect(memoSource).toContain("memo-material-row");
    expect(memoSource).toContain("memo-editor-dialog");
    expect(memoSource).not.toContain('>اختيار</Button>');
    expect(styleSource).toContain("width: min(1780px, calc(100vw - 2rem)) !important");
    expect(styleSource).toContain("height: min(920px, calc(100vh - 2rem)) !important");
    expect(styleSource).toContain(".max-w-5xl { width: min(1780px, calc(100vw - 2rem)) !important");
  });

  it("يبقي رأس المذكرة وإجراءاتها متاحة ويقصر التمرير على جدول البنود الطويل", () => {
    expect(memoSource).toContain('className="memo-items-scroll min-h-0 flex-1 basis-0 overflow-y-auto overflow-x-auto overscroll-contain bg-white"');
    expect(memoSource).toContain('className="grid min-h-[360px] flex-none gap-3 xl:grid-cols-[minmax(0,1fr)_320px]"');
    expect(memoSource).toContain("إضافة مادة");
    expect(memoSource).toContain("لم تتم إضافة أي مادة بعد");
    expect(memoSource).toContain('aria-label="البحث عن مادة"');
    expect(memoSource).toContain("بحث المواد");
    expect(memoSource).toContain("Enter لإنشائها.");
    expect(memoSource).toContain("مواد المذكرة");
    expect(memoSource).toContain("بحث بالرقم المالي");
    expect(memoSource).toContain("بحث بالرقم المتسلسل للمذكرة");
    expect(memoSource).toContain("البحث هنا يصفّي رأس المذكرة كاملًا، وليس موادها فقط");
    expect(memoSource).toContain("filterMemos");
    expect(memoSource).toContain("mode?: \"standard\" | \"transfer\"");
    expect(memoSource).toContain('inboundMode?: "receipt" | "entry"');
    expect(memoSource).toContain('const inboundEntry = inbound && inboundMode === "entry"');
    expect(memoSource).toContain("const usePreview = isDevelopment && !isAuthenticated");
    expect(memoSource).toContain("trpc.materials.list.useQuery(");
    expect(memoSource).toContain("trpc.materials.previewList.useQuery(");
    expect(memoSource).toContain("search: materialSearch,");
    expect(memoSource).toContain("const loadedMaterials =");
    expect(memoSource).toContain("const selectedMaterialCache = lines");
    expect(memoSource).toContain("line.materialId && line.materialName");
    expect(memoSource).toContain("الإدخال للمواد المُعادة");
    expect(memoSource).toContain("استلام مواد جديدة — تدخل أول مرة للمستودع");
    expect(memoSource).not.toContain("isAlwaysNewReceiptMaterial");
    expect(memoSource).toContain("محضر تركيب وتنسيق");
    expect(memoSource).toContain("تركيب وتنسيق");
    expect(memoSource).not.toContain("تركيب وتنسيق — بلا سعر");
    expect(memoSource).not.toContain("مطابقة البنود");
    expect(memoSource).toContain('toast.success("تم إنشاء المذكرة وترحيل حركتها إلى المخزون بنجاح.")');
    expect(styleSource).toContain(".memo-editor-dialog form > div:nth-child(2) { display: none; }");
    expect(styleSource).toContain('[role="dialog"] form > div[class*="min-h-0"][class*="flex-1"] > div[class*="overflow-x-auto"]');
    expect(styleSource).toContain("overflow: auto");
    expect(contractSource).toContain("يُمرَّر جدول البنود فقط");
  });

  it("يضيف كل مادة مختارة من البحث في سطر جديد ويحافظ على الأسطر السابقة", () => {
    expect(memoSource).toContain("setLines(current =>");
    expect(memoSource).toContain("const emptyLineIndex = current.findIndex(line => !line.materialId)");
    expect(memoSource).toContain("materialName: selectedMaterial.name");
    expect(memoSource).toContain("return [...current, { ...emptyLine(), ...selectedMaterialDetails }]");
    expect(memoSource).toContain("selectedMaterialCache.filter(");
    expect(memoSource).toContain("!loadedMaterials.some(");
    expect(memoSource).not.toContain("updateLine(targetLine, { materialId: String(id) })");
  });

  it("يفرض كمية صحيحة موجبة عند إضافة مادة إلى المذكرة", () => {
    expect(memoSource).toContain('min="0.001"');
    expect(memoSource).toContain('step="0.001"');
    expect(memoSource).toContain('inputMode="decimal"');
    expect(memoSource).toContain("const invalidQuantity = lines.some");
    expect(memoSource).toContain("أدخل كمية موجبة صحيحة أو عشرية");
  });

  it("يفتح إنشاء مادة جديدة بدل رفض مذكرة بلا مادة، ويركب الحوار في الواجهة الفعالة", () => {
    expect(memoSource).toContain("if (canCreateMaterial) openQuickMaterial();");
    expect(memoSource).toContain("onClick={openQuickMaterial}");
    expect(memoSource).toContain("filteredMaterials.length > 0");
    expect(memoSource).toContain("event.stopPropagation();");
    const dialogMount = memoSource.lastIndexOf("<MemoQuickMaterialDialog");
    expect(dialogMount).toBeGreaterThan(memoSource.lastIndexOf("</AlertDialog>"));
    expect(memoSource).toContain("onMaterialCreated={addCreatedMaterial}");
  });

  it("يطبق تنسيق الأرقام المختصر على جداول الواجهة", () => {
    expect(inventorySource).toContain('import { formatPrintNumber } from "@/lib/printNumber";');
    expect(inventorySource).toContain("formatPrintNumber(row.onHandQuantity)");
    expect(materialsSource).toContain('import { formatPrintNumber } from "@/lib/printNumber";');
    expect(materialsSource).toContain("formatPrintNumber(material.minimumStock)");
    expect(memoDetailsSource).toContain("formatPrintNumber(item.quantity)");
  });

  it("يخفي عمود السعر كاملًا في المذكرات غير المسعّرة ويبقيه للاستلام الجديد", () => {
    expect(memoSource).toContain("{priceAllowed && <th className=\"px-3 py-2\">السعر</th>}");
    expect(memoSource).toContain("{priceAllowed && (");
    expect(memoSource).toContain("colSpan={priceAllowed ? 7 : 6}");
    expect(memoDetailsSource).toContain("memoClassificationHasPrice(classification)");
  });

  it("يحصر سجل المذكرات بالتصفح والبحث وينقل الإجراءات إلى التفاصيل", () => {
    expect(memoSource).not.toContain("trpc.memos.approve.useMutation");
    expect(memoSource).not.toContain("trpc.memos.cancel.useMutation");
    expect(memoSource).not.toContain("trpc.memos.delete.useMutation");
    expect(memoSource).not.toContain("startMemoPrint");
    expect(memoSource).toContain("memoGeneralSearch");
    expect(memoSource).toContain("memoFinancialSearch");
    expect(memoSource).toContain("memoSerialSearch");
    expect(memoDetailsSource).toContain("trpc.memos.cancel.useMutation");
    expect(memoDetailsSource).toContain("trpc.memos.delete.useMutation");
    expect(memoDetailsSource).toContain("printMemo(memo)");
    expect(memoDetailsSource).not.toContain("trpc.memos.approve");
    expect(memoDetailsSource).not.toContain("مطابقة مع المالية");
    expect(memoDetailsSource).not.toContain("حالة المطابقة المالية");
    expect(memoSource).not.toContain("window.print()");
  });

  it("يرحّل الإنشاء المخزون مباشرةً ويزيل مسار الاعتماد المنفصل", () => {
    expect(memoSource).toContain("تم إنشاء المذكرة وترحيل حركتها إلى المخزون بنجاح.");
    expect(dbSource).toContain('const status = "approved" as const');
    expect(dbSource).toContain('movementType: input.type');
    expect(dbSource).toContain("لا يتوفر رصيد كافٍ للمادة");
    expect(dbSource).toContain('.for("update")');
    expect(dbSource).not.toContain("export async function approveMemo(");
    expect(routerSource).toContain("لم يعد هناك اعتماد منفصل");
    expect(routerSource).not.toContain("warehouseDb.approveMemo");
    expect(routerSource).not.toContain("review: reviewerProcedure");
  });

  it("يتنقل بين السابق والتالي ضمن التصنيف نفسه وبترتيب المذكرات", () => {
    expect(memoDetailsSource).toContain(
      ".filter(row => row.classification === classification)"
    );
    expect(memoDetailsSource).toContain(".slice()");
    expect(memoDetailsSource).toContain(".reverse()");
    expect(memoDetailsSource).toContain("const previousMemo = currentIndex > 0");
    expect(memoDetailsSource).toContain("currentIndex + 1");
    expect(memoDetailsSource).toContain('aria-label="المذكرة السابقة"');
    expect(memoDetailsSource).toContain('aria-label="المذكرة التالية"');
  });

  it("يوثق عناصر القبول المرئية وبنية الطباعة الرسمية القابلة للمراجعة", () => {
    ["تبويب نشط", "النقر على صف المادة", "لا تظهر أعمدة السعر أو القيمة", "الجمهورية العربية السورية", "إرسال إلى الطابعة", "أمين المستودع"].forEach(text => expect(contractSource).toContain(text));
    ["الرئيسية", "المذكرات", "المستودع", "أدوات"].forEach(tab => expect(layoutSource).toContain(`label: "${tab}"`));
  });

  it("يحذف المسودة مباشرةً مع الإبقاء على حماية المذكرات المرحّلة", () => {
    expect(memoSource).not.toContain("تأكيد الحذف النهائي");
    expect(memoDetailsSource).toContain("/> حذف");
    expect(memoDetailsSource).toContain("deleteMutation.mutate({ id: memo.id });");
    expect(memoDetailsSource).toContain("window.confirm(");
    expect(memoDetailsSource).not.toContain("حذف نهائي");
    expect(memoDetailsSource).toContain("trpc.memos.delete.useMutation");
    expect(dbSource).toContain('memo.status !== "draft"');
    expect(dbSource).toContain("for (const movement of movements)");
  });

  it("يضع الإلغاء الإداري ضمن التفاصيل دون حذف سجل المذكرة", () => {
    expect(memoSource).not.toContain("trpc.memos.cancel.useMutation");
    expect(memoSource).not.toContain("trpc.memos.delete.useMutation");
    expect(memoDetailsSource).toContain("trpc.memos.cancel.useMutation");
    expect(memoDetailsSource).toContain("إلغاء");
    expect(memoDetailsSource).toContain("سيبقى سجلها محفوظًا");
    expect(memoSource).not.toContain("<X className=\"ml-1 h-4 w-4\" />إغلاق");
  });

  it("يمنع تكرار رقم المذكرة قبل الإرسال ويعرض رسالة واضحة بدل الخطأ الخام", () => {
    expect(memoSource).toContain("const duplicate = rows.find");
    expect(memoSource).toContain("موجود مسبقًا في السجل");
    expect(memoSource).toContain("normalizedMemoNumber");
  });

  it("يملأ مركز الحاسب والرقم التسلسلي التالي عند فتح مذكرة جديدة", () => {
    expect(memoSource).toContain("trpc.memos.nextSerialNumber.useQuery");
    expect(memoSource).toContain('warehouse.name.trim().includes("المستودع المركزي")');
    expect(memoSource).toContain("Number(nextSerialNumber) <= MEMOS_PER_FOLDER");
    expect(memoSource).toContain("utils.memos.nextSerialNumber.invalidate()");
  });

  it("يربط الرقم التلقائي برقم المجلد ويفصل الإدخال اليدوي عن التلقائي", () => {
    expect(memoSource).toContain("folderNumber: folderNumber");
    expect(memoSource).toContain("تلقائي حسب رقم المجلد");
    expect(memoSource).toContain("إدخال يدوي");
    expect(dbSource).toContain("getNextMemoSerialNumber(");
    expect(dbSource).toContain("eq(memos.folderNumber, normalizedFolder)");
    expect(dbSource).toContain("رقم المجلد مطلوب لتوليد الرقم التسلسلي.");
    expect(routerSource).toContain("folderNumber: z.string().trim().max(64).optional()");
  });

  it("يوفر بحث الجهة وإضافتها من رأس المذكرة ثم يختارها تلقائيًا", () => {
    expect(memoSource).toContain("MemoPartyPicker");
    ["بحث واختيار جهة أو مورد", "handleSearchKeyDown", "إضافة جهة جديدة باسم", "limit: 500", "trpc.entities.listParties.useQuery", "trpc.entities.createParty.useMutation", "تمت إضافة الجهة واختيارها للمذكرة."].forEach(label => expect(partyPickerSource).toContain(label));
  });

  it("يفتح إضافة مادة جديدة عند الضغط على Enter بلا نتائج ويدرجها مباشرةً في سطر المذكرة", () => {
    ["MemoQuickMaterialDialog", "openQuickMaterial", "event.key === \"Enter\"", "إضافة مادة جديدة باسم", "materialSearchEnterRef", "if (materialSearchEnterRef.current)"].forEach(label => expect(memoSource).toContain(label));
    ["trpc.materials.create.useMutation", "تمت إضافة المادة وإدراجها في المذكرة.", "حفظ المادة وإضافتها"].forEach(label => expect(quickMaterialSource).toContain(label));
  });
});
