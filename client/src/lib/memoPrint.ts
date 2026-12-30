import { openPrintWindow } from "./printWindow";
import { displayCode } from "./displayCode";
import { classifyMemo } from "@shared/memoClassification";
import { formatPrintNumber } from "@/lib/printNumber";
import { MEMO_PRINT_ROWS_PER_PAGE } from "@shared/memoSerial";

type MemoPrintItem = {
  code: string;
  name: string;
  description?: string | null;
  cardNumber?: string | number | null;
  unit: string;
  quantity: string | number;
  unitPrice?: string | number | null;
  notes?: string | null;
};

export type PrintableMemo = {
  type: "inbound" | "outbound";
  classification?: "purchase" | "adjustment" | "transfer" | "return" | null;
  memoNumber: string;
  memoDate: Date | string;
  warehouseName: string;
  partyName?: string | null;
  folderNumber?: string | null;
  orderNumber?: string | null;
  orderDate?: Date | string | null;
  invoiceNumber?: string | null;
  invoiceDate?: Date | string | null;
  referenceNumber?: string | null;
  notes?: string | null;
  items: MemoPrintItem[];
};

const escapeHtml = (value: unknown) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    char =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char] ?? char
  );
const dateValue = (value: Date | string | null | undefined) =>
  value ? new Date(value).toLocaleDateString("ar-SY") : "";

const arabicUnits = [
  "صفر",
  "واحد",
  "اثنان",
  "ثلاثة",
  "أربعة",
  "خمسة",
  "ستة",
  "سبعة",
  "ثمانية",
  "تسعة",
  "عشرة",
  "أحد عشر",
  "اثنا عشر",
  "ثلاثة عشر",
  "أربعة عشر",
  "خمسة عشر",
  "ستة عشر",
  "سبعة عشر",
  "ثمانية عشر",
  "تسعة عشر",
];
const arabicTens = [
  "",
  "",
  "عشرون",
  "ثلاثون",
  "أربعون",
  "خمسون",
  "ستون",
  "سبعون",
  "ثمانون",
  "تسعون",
];
const arabicHundreds = [
  "",
  "مائة",
  "مئتان",
  "ثلاثمائة",
  "أربعمائة",
  "خمسمائة",
  "ستمائة",
  "سبعمائة",
  "ثمانمائة",
  "تسعمائة",
];

const arabicUnderThousand = (value: number): string => {
  if (value < 20) return arabicUnits[value];
  if (value < 100) {
    const ones = value % 10;
    return ones ? `${arabicUnits[ones]} و${arabicTens[Math.floor(value / 10)]}` : arabicTens[value / 10];
  }
  const hundreds = Math.floor(value / 100);
  const remainder = value % 100;
  return remainder ? `${arabicHundreds[hundreds]} و${arabicUnderThousand(remainder)}` : arabicHundreds[hundreds];
};

const arabicNumberWords = (value: number): string => {
  if (!Number.isFinite(value)) return "";
  const integer = Math.max(0, Math.trunc(value));
  if (integer < 1000) return arabicUnderThousand(integer);

  const thousands = Math.floor(integer / 1000);
  const remainder = integer % 1000;
  let thousandsText: string;
  if (thousands === 1) thousandsText = "ألف";
  else if (thousands === 2) thousandsText = "ألفان";
  else if (thousands < 11) thousandsText = `${arabicUnderThousand(thousands)} آلاف`;
  else thousandsText = `${arabicNumberWords(thousands)} ألف`;
  return remainder ? `${thousandsText} و${arabicUnderThousand(remainder)}` : thousandsText;
};

const itemCountWords = (count: number): string => {
  if (count === 1) return "قلماً واحد لا غير";
  if (count === 2) return "قلمان لا غير";
  if (count >= 3 && count <= 10) return `${arabicUnderThousand(count)} أقلام لا غير`;
  return `${arabicNumberWords(count)} قلماً لا غير`;
};

const entryQuantityWords = (count: number): string => {
  if (count === 1) return "قلماً واحداً فقط لا غير";
  if (count === 2) return "قلمان فقط لا غير";
  if (count >= 3 && count <= 10) return `${arabicUnderThousand(count)} أقلام فقط لا غير`;
  return `${arabicNumberWords(count)} قلماً فقط لا غير`;
};

const deliveryQuantityWords = (value: string | number): string => {
  const quantity = Math.max(0, Math.trunc(Number(value)));
  return Number.isFinite(quantity) ? `${arabicNumberWords(quantity)} فقط` : "";
};

const deliveryItemCountWords = (count: number): string => {
  if (count === 1) return "قلماً واحداً";
  if (count === 2) return "قلمان";
  if (count >= 3 && count <= 10) return `${arabicUnderThousand(count)} أقلام`;
  return `${arabicNumberWords(count)} قلماً`;
};

const resolvePrintClassification = (memo: PrintableMemo) => {
  const detected = classifyMemo(memo);
  if (memo.classification) return memo.classification;
  if (
    detected === "adjustment" &&
    /تركيب|تنسيق|تسليم وتنسيق/.test(memo.notes || "")
  )
    return "transfer";
  return detected;
};

export function buildMemoPrintHtml(memo: PrintableMemo) {
  const inbound = memo.type === "inbound";
  const classification = resolvePrintClassification(memo);
  const isTransfer = classification === "transfer";
  const pageWidth = isTransfer ? "297mm" : "210mm";
  const pageHeight = isTransfer ? "210mm" : "297mm";
  const printPageHeight = isTransfer ? "196mm" : "283mm";
  const isEntry = inbound && classification === "return";
  const isPurchase = classification === "purchase";
  const isDelivery = !inbound && !isTransfer;
  const title =
    classification === "purchase"
      ? "مذكرة استلام"
      : classification === "return"
        ? "مذكرة إدخال"
        : isTransfer
          ? "محضر تركيب وتنسيق"
          : "مذكرة تسليم";
  const quantityTitle = isTransfer
    ? "الكمية المركبة والمنسقة"
    : inbound
      ? "الكمية المستلمة"
      : "الكمية المسلمة";
  const showPrices = classification === "purchase";
  const showFinancialNumber = classification === "purchase" || isTransfer;
  const partyPhrase = isTransfer
    ? "تم تركيبها وتنسيقها في"
    : inbound
      ? "وردت من"
      : "سلمت إلى";
  const referenceLabel = isTransfer ? "محضر تركيب وتنسيق رقم" : "المذكرة رقم";
  const footerAction = isTransfer
    ? "فقد جرى تركيبها وتنسيقها"
    : inbound
      ? "فقد جرى استلامها"
      : "فقد جرى تسليمها";
  const recipientLabel = isTransfer ? "الجهة المستفيدة" : "الاسم";
  const memoDate = dateValue(memo.memoDate);
  const invoiceDate = dateValue(memo.invoiceDate);
  const entryInvoiceDate = invoiceDate || "/&nbsp;&nbsp;/&nbsp;&nbsp;20";
  const entryInvoiceNumber = memo.invoiceNumber?.trim()
    ? escapeHtml(memo.invoiceNumber)
    : "";
  const entryOrderDate = memo.orderDate
    ? escapeHtml(dateValue(memo.orderDate))
    : "/&nbsp;&nbsp;/&nbsp;&nbsp;20";
  const entryOrderNumber = memo.orderNumber?.trim()
    ? escapeHtml(memo.orderNumber)
    : "";
  const deliveryOrderNumber = memo.orderNumber?.trim()
    ? escapeHtml(memo.orderNumber)
    : "................................";
  const deliveryOrderDate = memo.orderDate
    ? escapeHtml(dateValue(memo.orderDate))
    : "/&nbsp;&nbsp;/&nbsp;&nbsp;20";
  const deliveryItemCountText = deliveryItemCountWords(memo.items.length);
  const purchaseMemoDate = memoDate || "/&nbsp;&nbsp;/&nbsp;&nbsp;20";
  const purchasePartyName = memo.partyName?.trim() ? escapeHtml(memo.partyName) : "";
  const purchaseInvoiceNumber = entryInvoiceNumber;
  const purchaseInvoiceDate = entryInvoiceDate;
  const transferMemoDate = memoDate || " /   /   202 ";
  const transferInvoiceDate = invoiceDate || " /    /   202 ";
  const transferInvoiceNumber = memo.invoiceNumber?.trim()
    ? escapeHtml(memo.invoiceNumber)
    : "    ";
  const transferPartyName = memo.partyName?.trim()
    ? escapeHtml(memo.partyName)
    : "        ";
  const totalValue = memo.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0
  );
  const purchaseItemCountText = itemCountWords(memo.items.length);
  const entryItemCountText = entryQuantityWords(memo.items.length);
  const purchaseTotalText = `${arabicNumberWords(totalValue)} ليرة سورية جديدة`;
  // const orderDate = dateValue(memo.orderDate);

  // const renderRows = (items: MemoPrintItem[], offset: number) => items.map((item, index) => {
  //   const lineTotal = Number(item.quantity || 0) * Number(item.unitPrice || 0);
  //   const description = item.description || "";
  //   const cardNumber = item.cardNumber || "";
  //   const notes = item.notes || "";
  //   return `<tr><td>${offset + index + 1}</td><td>${escapeHtml(displayCode(item.code))}</td><td class="item-name">${escapeHtml(item.name)}</td><td>${escapeHtml(description)}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(formatPrintNumber(item.quantity))}</td>${showPrices ? `<td>${escapeHtml(formatPrintNumber(item.unitPrice || ""))}</td><td>${escapeHtml(formatPrintNumber(lineTotal || ""))}</td>` : ""}<td>${escapeHtml(cardNumber)}</td><td>${escapeHtml(notes)}</td></tr>`;
  // }).join("");
  const orderDate = dateValue(memo.orderDate);

  const blankRow = (columnCount: number) =>
    `<tr>${Array.from({ length: columnCount }, () => "<td></td>").join("")}</tr>`;

  const renderRows = (items: MemoPrintItem[], offset: number) =>
    Array.from({ length: 11 }, (_, index) => {
      const item = items[index];
      if (!item) return blankRow(isEntry ? 7 : 8);
      const lineTotal =
        Number(item.quantity || 0) * Number(item.unitPrice || 0);

      const description = item.description?.trim() || "";

      const cardNumber = item.cardNumber || "";

      const materialNotes = item.notes?.trim() || "";

      if (isEntry) {
        return `<tr><td>${offset + index + 1}</td><td>${escapeHtml(displayCode(item.code))}</td><td class="item-name">${escapeHtml(item.name)}${description ? `<br/>${escapeHtml(description)}` : ""}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(formatPrintNumber(item.quantity))}</td><td>${escapeHtml(cardNumber)}</td><td>${escapeHtml(materialNotes)}</td></tr>`;
      }

      return `<tr>
        <td>${offset + index + 1}</td>
        <td>${escapeHtml(displayCode(item.code))}</td>
        <td class="item-name">${escapeHtml(item.name)}</td>
        <td>${escapeHtml(description)}</td>
        <td>${escapeHtml(item.unit)}</td>
        <td>${escapeHtml(formatPrintNumber(item.quantity))}</td>
        ${
          showPrices
            ? `<td>${escapeHtml(formatPrintNumber(item.unitPrice || ""))}</td>
               <td>${escapeHtml(formatPrintNumber(lineTotal || ""))}</td>`
            : ""
        }
        <td>${escapeHtml(cardNumber)}</td>
        <td>${escapeHtml(materialNotes)}</td>
      </tr>`;
    }).join("");

  const renderPriceGridCell = (
    value: string | number | null | undefined,
    cellCount: 6 | 8,
    reservedCellCount: 0 | 2 = 0
  ) => {
    const formattedValue =
      value === "" || value === null || value === undefined
        ? ""
        : formatPrintNumber(value);
    // Receipt grids leave the two rightmost qirsh cells blank. Render only
    // whole pounds here; retain the original amounts for financial calculations.
    const gridValue = reservedCellCount
      ? formattedValue.split(/[.٫]/)[0]
      : formattedValue;
    const availableCellCount = cellCount - reservedCellCount;
    const valueCharacters = Array.from(gridValue).reverse();
    if (reservedCellCount && valueCharacters.length > availableCellCount) {
      // Never drop leading digits when an amount exceeds the printed boxes.
      const reservedCells = "<span></span>".repeat(reservedCellCount);
      return `<td class="price-grid-cell price-grid-${cellCount}"><div>${reservedCells}<span style="grid-column:span ${availableCellCount};direction:ltr;white-space:nowrap">${escapeHtml(gridValue)}</span></div></td>`;
    }
    const cells = Array.from(
      { length: cellCount },
      (_, index) => `<span>${escapeHtml(index < reservedCellCount ? "" : valueCharacters[index - reservedCellCount] || "")}</span>`
    ).join("");
    return `<td class="price-grid-cell price-grid-${cellCount}"><div>${cells}</div></td>`;
  };

  const renderTransferTable = (items: MemoPrintItem[], offset: number) => {
    const itemRows = Array.from({ length: 11 }, (_, index) => {
      const item = items[index];
      const serial = item ? String(offset + index + 1) : "";
      const name = item ? escapeHtml(item.name) : "";
      const code = item ? escapeHtml(displayCode(item.code)) : "";
      // const description = item ? escapeHtml(item.description || "") : "";
      const description = item
        ? escapeHtml(item.description?.trim() || "")
        : "";

      const notes = item ? escapeHtml(item.notes?.trim() || "") : "";

      const unit = item ? escapeHtml(item.unit) : "";
      const quantity = item ? escapeHtml(formatPrintNumber(item.quantity)) : "";
      // const notes = item ? escapeHtml(item.notes || "") : "";
      const price =
        item &&
        item.unitPrice !== null &&
        item.unitPrice !== undefined &&
        String(item.unitPrice).trim() !== ""
          ? escapeHtml(formatPrintNumber(item.unitPrice))
          : "";
      const lineTotal =
        Number(item?.quantity || 0) * Number(item?.unitPrice || 0);
      const total = item && lineTotal > 0
        ? escapeHtml(formatPrintNumber(lineTotal))
        : "";
      return `<tr><td>${serial}</td><td class="transfer-material-name">${name}</td><td>${code}</td><td>${description}</td><td>${unit}</td><td>${quantity}</td><td>${notes}</td>${renderPriceGridCell(price, 6, 2)}${renderPriceGridCell(total, 8, 2)}<td></td><td></td><td></td><td></td><td></td><td></td></tr>`;
    }).join("");
    //<colgroup><col style="width:4%"/><col style="width:13%"/><col style="width:7%"/><col style="width:13%"/><col style="width:6%"/><col style="width:6%"/><col style="width:7%"/><col style="width:8%"/><col style="width:8%"/><col style="width:4%"/><col style="width:12%"/><col style="width:12%"/><col style="width:6%"/><col style="width:6%"/><col style="width:7%"/></colgroup>

    const pagePriceTotal = items.reduce(
      (sum, item) => sum + Number(item.unitPrice || 0),
      0
    );
    const pageValueTotal = items.reduce(
      (sum, item) =>
        sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
      0
    );
    const totalUnitPrice = pagePriceTotal > 0
      ? escapeHtml(formatPrintNumber(pagePriceTotal))
      : "";
    const totalValueCell = pageValueTotal > 0
      ? renderPriceGridCell(pageValueTotal, 8, 2)
      : renderPriceGridCell("", 8, 2);
    const totalRow = `<tr class="memo-total-row" style="font-weight:700"><td colspan="7" class="transfer-total-prefix"></td><td class="transfer-total-unit-price">${totalUnitPrice}</td>${totalValueCell}<td colspan="6"></td></tr>`;
    const rows = `${itemRows}${totalRow}`;
    return `<table class="official-table transfer-table">
<colgroup>
  <col style="width:4%"/>
  <col style="width:14%"/>
  <col style="width:5%"/>
  <col style="width:12%"/>
  <col style="width:5%"/>
  <col style="width:5%"/>
  <col style="width:9%"/>
  <col style="width:9%"/>
  <col style="width:9%"/>
  <col style="width:3%"/>
  <col style="width:13%"/>
  <col style="width:11%"/>
  <col style="width:5%"/>
  <col style="width:5%"/>
  <col style="width:8%"/>
</colgroup>

    <thead><tr><th colspan="6">المواد المركبة</th><th rowspan="2">ملاحظات</th><th rowspan="2">السعر<br/>الإفرادي<br/>ل.س</th><th rowspan="2">القيمة<br/>الإجمالية<br/>ل.س</th><th colspan="5">المواد المنسقة</th><th rowspan="2">ملاحظات</th></tr><tr><th class="transfer-serial-header"><span class="transfer-serial-word">المتسلسل</span></th><th>اسم المادة</th><th>رمزها</th><th>مواصفاتها</th><th>الوحدة</th><th>الكمية</th><th class="transfer-serial-header"><span class="transfer-serial-word">المتسلسل</span></th><th>اسم المادة</th><th>مواصفاتها</th><th>الوحدة</th><th>الكمية</th></tr></thead><tbody>${rows}</tbody></table>`;
  };

  const renderPurchaseRows = (items: MemoPrintItem[], offset: number) =>
    Array.from({ length: 11 }, (_, index) => {
      const item = items[index];
      if (!item)
        return `<tr><td></td><td></td><td></td><td></td><td></td>${renderPriceGridCell("", 6, 2)}${renderPriceGridCell("", 8, 2)}<td></td><td></td></tr>`;
      const lineTotal =
        Number(item.quantity || 0) * Number(item.unitPrice || 0);
      const description = item.description?.trim() || "";
      const materialNotes = item.notes?.trim() || "";
      return `<tr><td>${offset + index + 1}</td><td>${escapeHtml(displayCode(item.code))}</td><td class="item-name">${escapeHtml(item.name)}${description ? `<br/>${escapeHtml(description)}` : ""}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(formatPrintNumber(item.quantity))}</td>${renderPriceGridCell(item.unitPrice, 6, 2)}${renderPriceGridCell(lineTotal || "", 8, 2)}<td>${escapeHtml(item.cardNumber || "")}</td><td>${escapeHtml(materialNotes)}</td></tr>`;
    }).join("") +
    `<tr class="memo-total-row" style="font-weight:700"><td colspan="5">المجموع</td>${renderPriceGridCell("", 6, 2)}${renderPriceGridCell(items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0) || "", 8, 2)}<td colspan="2"></td></tr>`;

  const renderDeliveryRows = (items: MemoPrintItem[], offset: number) =>
    Array.from({ length: 11 }, (_, index) => {
      const item = items[index];
      if (!item) return blankRow(9);
      const description = item.description?.trim() || "";
      const materialNotes = item.notes?.trim() || "";
      return `<tr><td>${offset + index + 1}</td><td>${escapeHtml(displayCode(item.code))}</td><td class="item-name">${escapeHtml(item.name)}${description ? `<br/>${escapeHtml(description)}` : ""}</td><td>${escapeHtml(item.unit)}</td><td>${escapeHtml(formatPrintNumber(item.quantity))}</td><td>${escapeHtml(deliveryQuantityWords(item.quantity))}</td><td></td><td>${escapeHtml(item.cardNumber || "")}</td><td>${escapeHtml(materialNotes)}</td></tr>`;
    }).join("");

  const renderTable = (items: MemoPrintItem[], offset: number) => {
    if (isTransfer) return renderTransferTable(items, offset);
    if (!inbound && !showPrices) {
      const body = renderDeliveryRows(items, offset);
      return `<table class="official-table delivery-table"><colgroup><col style="width:8%"/><col style="width:8%"/><col style="width:26%"/><col style="width:7%"/><col style="width:8%"/><col style="width:11%"/><col style="width:10%"/><col style="width:9%"/><col style="width:13%"/></colgroup><thead><tr><th rowspan="2" class="delivery-serial-header">المتسلسل</th><th colspan="3">المادة</th><th colspan="2">الكمية المسلمة</th><th rowspan="2">جهة الاستعمال</th><th rowspan="2">رقم بطاقة</th><th rowspan="2">ملاحظات</th></tr><tr><th>رمزها</th><th>اسمها وأوصافها</th><th>وحدتها</th><th>رقماً</th><th>كتابةً</th></tr></thead><tbody>${body}</tbody></table>`;
    }
    const columns = showPrices
      ? '<col style="width:7%"/><col style="width:6%"/><col style="width:27%"/><col style="width:6%"/><col style="width:8%"/>' +
        '<col style="width:12%"/><col style="width:16%"/>' +
        '<col style="width:8%"/><col style="width:10%"/>'
      : isEntry
        ? '<col style="width:10%"/><col style="width:8%"/><col style="width:28%"/><col style="width:10%"/><col style="width:12%"/><col style="width:12%"/><col style="width:20%"/>'
        : '<col style="width:7%"/><col style="width:7%"/><col style="width:22%"/><col style="width:16%"/><col style="width:7%"/><col style="width:10%"/><col style="width:12%"/><col style="width:19%"/>';
    const priceHeaders = showPrices
      ? isPurchase
        ? '<th rowspan="2">السعر ل.س</th><th rowspan="2">القيمة ل.س</th>'
        : '<th rowspan="2">السعر الإفرادي</th><th rowspan="2">الإجمالي</th>'
      : "";
    const body = showPrices
      ? renderPurchaseRows(items, offset)
      : renderRows(items, offset) || `<tr><td colspan="${isEntry ? 7 : 8}">&nbsp;</td></tr>`;
    const materialHeaders = isPurchase || isEntry
      ? `<th colspan="${isEntry ? 3 : 4}">المادة</th>`
      : "<th colspan=\"4\">المادة</th>";
    const materialSubheaders = isPurchase
      ? "<th>المتسلسل</th><th>رمزها</th><th>اسمها وأوصافها</th><th>وحدتها</th>"
      : isEntry
        ? "<th>رمزها</th><th>اسمها وأوصافها</th><th>وحدتها</th>"
        : "<th>رمزها</th><th>اسمها</th><th>أوصافها</th><th>وحدتها</th>";
    const serialHeader = isPurchase ? "المتسلسل" : "الرقم<br/>المتسلسل";
    const serialHeaderCell = isPurchase ? "" : `<th rowspan="2" class="serial-column-title">${serialHeader}</th>`;
    return `<table class="official-table${isPurchase ? " purchase-table" : ""}"><colgroup>${columns}</colgroup><thead><tr>${serialHeaderCell}${materialHeaders}<th rowspan="2">${quantityTitle}</th>${priceHeaders}<th rowspan="2">${isPurchase ? "رقم البطاقة" : "رقم بطاقة<br/>المواد"}</th><th rowspan="2">ملاحظات</th></tr><tr>${materialSubheaders}</tr></thead><tbody>${body}</tbody></table>`;
  };

  const pageSerialNumber = (pageIndex: number) => {
    const normalizedStart = memo.memoNumber
      .trim()
      .replace(/[٠-٩۰-۹]/g, digit => {
        const code = digit.charCodeAt(0);
        return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
      });
    if (!/^\d+$/.test(normalizedStart)) return memo.memoNumber;

    const start = Number(normalizedStart);
    if (!Number.isSafeInteger(start)) return memo.memoNumber;

    const incremented = String(start + pageIndex);
    if (/[٠-٩]/.test(memo.memoNumber))
      return incremented.replace(/\d/g, digit =>
        String.fromCharCode(0x0660 + Number(digit))
      );
    if (/[۰-۹]/.test(memo.memoNumber))
      return incremented.replace(/\d/g, digit =>
        String.fromCharCode(0x06f0 + Number(digit))
      );
    return incremented;
  };
  const renderHeader = (pageIndex: number) =>
    `<header class="memo-header${isPurchase ? " purchase-memo-header" : isEntry ? " entry-memo-header" : ""}" ${isTransfer || inbound || isDelivery ? `style="position:relative;min-height:${inbound && !isPurchase ? "36mm" : "26mm"}"` : ""}><section class="government"><div class="government-lines">الجمهورية العربية السورية<span>وزارة المالية</span></div></section><section class="memo-title"><h1>${title}</h1>${isTransfer ? `<p class="transfer-financial-number">${escapeHtml(memo.referenceNumber || "")}</p>` : isTransfer || !inbound || isEntry || isPurchase ? "" : "<p>مركز الحاسب</p>"}</section><section class="memo-meta${isDelivery || isEntry || isPurchase ? " delivery-meta" : ""}" ${isTransfer || inbound || isDelivery ? `style="position:absolute;left:${isPurchase ? "-8mm" : "0"};top:0;width:48mm;text-align:right;direction:rtl"` : ""}>${isTransfer ? `<p>نموذج مستودع رقم ( ٤ )</p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم المجلد</span><span>${escapeHtml(memo.folderNumber)}</span></p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم المتسلسل</span><span>${escapeHtml(pageSerialNumber(pageIndex))}</span></p>` : inbound ? isPurchase ? `<p>نموذج مستودع رقم ( ٣ )</p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم الجلد</span><span>${escapeHtml(memo.folderNumber)}</span></p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم</span><span>${escapeHtml(memo.referenceNumber || "")}</span></p>` : `<p>نموذج مستودع رقم ( ٦ )</p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>${isEntry ? "الرقم المتسلسل" : "رقم المحضر"}</span><span>${escapeHtml(pageSerialNumber(pageIndex))}</span></p>${isEntry ? `<p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم المجلد</span><span>${escapeHtml(memo.folderNumber || "")}</span></p>` : ""}<p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>التاريخ</span><span>${memoDate ? escapeHtml(memoDate) : "/&nbsp;&nbsp;/&nbsp;&nbsp;20"}</span></p>` : `<p>نموذج مستودع رقم ( ٩ )</p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>رقم الجلد</span><span>${escapeHtml(memo.folderNumber)}</span></p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>الرقم المتسلسل</span><span>${escapeHtml(pageSerialNumber(pageIndex))}</span></p><p style="display:flex;align-items:baseline;gap:2ch;white-space:nowrap"><span>التاريخ</span><span>${memoDate ? escapeHtml(memoDate) : "/&nbsp;&nbsp;/&nbsp;&nbsp;200"}</span></p>`}</section></header>`;
  const renderFooter = () =>
    !inbound && !showPrices && !isTransfer
      ? `<footer class="memo-footer delivery-footer"><p class="delivery-condition">تم تسليم المواد المبينة أعلاه فقط ${escapeHtml(deliveryItemCountText)} وهي: بحالة جيدة ومطابقة للمواصفات المحددة في طلب المواد / فاتورة بيع</p><p class="delivery-reference-number">رقم /&nbsp;&nbsp;${deliveryOrderNumber}&nbsp;&nbsp;/&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${deliveryOrderDate}</p><section class="delivery-recipient"><strong>المستلم :</strong><p>الاسم :</p><p>التوقيع :</p></section><hr class="delivery-divider"/><p class="delivery-stock-note">تم تسجيل المواد المسلمة المشار إليها أعلاه في بطاقات المستودع بتاريخ&nbsp;&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;20</p><section class="delivery-storekeeper"><strong>أمين المستودع :</strong><p>الاسم :</p><p>التوقيع :</p></section></footer>`
      : isTransfer
      ? `<footer class="memo-footer transfer-footer"><section class="transfer-signatures" style="display:flex;flex-direction:column;gap:5mm;margin-top:10mm"><div class="transfer-signature-row transfer-top-row" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12mm"><div style="min-height:25mm;text-align:right"><strong>القائم بالعمل</strong><p>الاسم :</p><p>التوقيع :</p></div><div style="min-height:25mm;text-align:right"><strong>المسؤول عن المادة/الآلية التي تم إصلاحها أو صيانتها</strong><p>الاسم :</p><p>التوقيع :</p></div><div style="min-height:25mm;text-align:right"><strong>رئيس اللوازم</strong><p>الاسم :</p><p>التوقيع :</p></div></div><p class="transfer-receipt" style="margin:0;text-align:center;font-weight:700;transform:translateX(4mm)">تم استلام القطع المنسقة والمبينة أعلاه وسجلت في بطاقتها.</p><div class="transfer-signature-row transfer-bottom-row" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12mm"><div style="min-height:25mm;text-align:right"><strong>أمين المستودع</strong><p>الاسم :</p><p>التوقيع :</p></div><div style="min-height:25mm;text-align:right"><strong>مصدق المدير المختص</strong><p>الاسم :</p><p>التوقيع :</p></div></div></section></footer>`
      : isEntry
      ? `<footer class="memo-footer entry-footer"><p style="margin:2mm 0">فقط كمية وقدرها ${escapeHtml(entryItemCountText)} وقيمتها مبلغ ....................................................</p><p style="margin:2mm 0">تم استلام المواد المبينة أعلاه وفقاً للمواصفات المحددة في الفاتورة رقم&nbsp;&nbsp;(${entryOrderNumber})&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${entryOrderDate}</p><p style="margin:2mm 0">وتم تسجيلها في بطاقات المستودع المشار إليها</p><section class="signature-area entry-signature-area" style="grid-template-columns:1fr 1fr;direction:ltr;gap:0;margin:8mm auto 0;width:64%"><div class="storekeeper" style="text-align:right;direction:rtl"><p>أمين المستودع</p><p>الاسم:</p><p>التوقيع:</p></div><div class="recipient" style="text-align:right;direction:rtl"><p>المسلم</p><p>الاسم:</p><p>التوقيع:</p></div></section></footer>`
      : isPurchase
      ? `<footer class="memo-footer purchase-footer"><p style="margin:2mm 0">فقط كمية وقدرها ${escapeHtml(purchaseItemCountText)} وقيمتها مبلغ ${escapeHtml(purchaseTotalText)}</p><p style="margin:2mm 0">تم استلام المواد المبينة أعلاه وفقاً للمواصفات المحددة في الفاتورة رقم&nbsp;&nbsp;(${purchaseInvoiceNumber})&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${purchaseInvoiceDate}</p><p style="margin:2mm 0">ويجري استلامها في المستودع وتم تسجيلها في بطاقات المستودع المشار إليها</p><section class="signature-area purchase-signature-area" style="grid-template-columns:1fr 1fr;direction:ltr;gap:0;margin:8mm auto 0;width:64%"><div class="storekeeper" style="text-align:right;direction:rtl"><p>أمين المستودع المستلم</p><p>الاسم:</p><p>التوقيع:</p></div><div class="recipient" style="text-align:right;direction:rtl"><p>المسلم</p><p>الاسم:</p><p>التوقيع:</p></div></section></footer>`
      : `<footer class="memo-footer"><div class="total-line"><strong>قيمة مجموعها :</strong><span>${showPrices ? escapeHtml(formatPrintNumber(memo.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0) || "")) : ""}</span></div><p>${footerAction} :</p><p>تم تسجيل المواد المبينة أعلاه في بطاقات المستودع أصولاً</p><p>وتم تسجيلها في بطاقات المستودع أصولاً</p><section class="signature-area"><div class="storekeeper"><p>أمين المستودع</p><p>الاسم :</p><p>التوقيع :</p></div><div class="recipient"><p>${recipientLabel} :</p><p>الاسم :</p><p>الوظيفة :</p><p>التوقيع :</p></div></section></footer>`;

  const rowsPerPage = MEMO_PRINT_ROWS_PER_PAGE;
  const pageItems = Array.from(
    { length: Math.max(1, Math.ceil(memo.items.length / rowsPerPage)) },
    (_, pageIndex) =>
      memo.items.slice(pageIndex * rowsPerPage, pageIndex * rowsPerPage + rowsPerPage)
  );
  const pages = pageItems
    .map((items, pageIndex) => {
      const isFirst = pageIndex === 0;
      const intro = isFirst
        ? isTransfer
          ? `<p class="memo-intro transfer-intro" style="text-align:center;direction:rtl;white-space:pre-wrap">بتاريخ ${escapeHtml(transferMemoDate)} تم تركيب المواد المبينة فيما يلي والواردة بموجب الفاتورة رقم ( ${transferInvoiceNumber} ) تاريخ ${escapeHtml(transferInvoiceDate)} من ${transferPartyName} وركبت على المادة/الآلية رقم             نوع        والعائدة           وسلمت القطع التبديلية المنسقة إلى أمين مستودع المواد التالفة كما يلي:</p>`
          : isEntry
            ? `<p class="memo-intro entry-intro">إن المواد المذكورة أدناه وردت من&nbsp;&nbsp;${escapeHtml(memo.partyName?.trim() || "")}<br/>بموجب الفاتورة رقم&nbsp;&nbsp;(${entryOrderNumber})&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${entryOrderDate}</p>`
          : isPurchase
            ? `<p class="memo-intro purchase-intro">إن المواد المذكورة أدناه وردت من&nbsp;&nbsp;${purchasePartyName}&nbsp;&nbsp;التاريخ&nbsp;&nbsp;${purchaseMemoDate}</p><p class="memo-reference purchase-reference">بموجب الفاتورة رقم&nbsp;&nbsp;(${purchaseInvoiceNumber})&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${purchaseInvoiceDate}</p>`
          : inbound
            ? `<p class="memo-intro">إن المواد المذكورة أدناه ${partyPhrase}&nbsp;&nbsp;${escapeHtml(memo.partyName)}</p><p class="memo-reference">بموجب ${referenceLabel}&nbsp;&nbsp;${escapeHtml(memo.referenceNumber || "")}&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${escapeHtml(memoDate)}<br/>وبموجب رقم الطلب&nbsp;&nbsp;${escapeHtml(memo.orderNumber)}&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${escapeHtml(orderDate)}</p>`
            : `<p class="memo-intro delivery-intro">تم تسليم المواد المذكورة إلى ${escapeHtml(memo.partyName?.trim() || "............................")}</p><p class="memo-reference delivery-reference">بموجب طلب مواد / فاتورة بيع رقم&nbsp;&nbsp;(${deliveryOrderNumber})&nbsp;&nbsp;تاريخ&nbsp;&nbsp;${deliveryOrderDate}</p>`
        : "";
      return `<main class="memo-sheet${isTransfer ? " transfer-memo" : ""} ${isFirst ? "memo-first-page" : "memo-continuation-page"}">${renderHeader(pageIndex)}${intro}${renderTable(items, pageIndex * rowsPerPage)}${renderFooter()}</main>`;
    })
    .join("");

  // Widen only receipt tables, then shift the wider screen preview slightly
  // toward the page center because the sheet has intentionally asymmetric padding.
  // The 12% / 16% financial columns give all 6 / 8 digit boxes equal width.
  const purchaseTableStyles = isPurchase
    ? `.purchase-table{width:calc(100% + 16mm);margin-inline:-8mm;position:relative;left:-6mm}
       @media print{.purchase-table{width:calc(100% + 4mm);margin-inline:-2mm;left:0}}`
    : "";

  return `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"/><title></title><style>
    @page{size:A4 ${isTransfer ? "landscape" : "portrait"};margin:7mm}*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:#e7edf1;color:#000}body{font-family:"Times New Roman",Tahoma,Arial,sans-serif}.preview-toolbar{position:sticky;top:0;z-index:10;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 18px;background:#163c5b;color:#fff;font-family:Tahoma,Arial,sans-serif;box-shadow:0 2px 8px #0003}.preview-toolbar strong{font-size:14px}.preview-toolbar span{margin-right:9px;font-size:12px;color:#d6ecfa}.preview-actions{display:flex;align-items:center;gap:8px}.preview-actions button{cursor:pointer;border:1px solid #9fd9f6;border-radius:5px;padding:8px 15px;background:#fff;color:#07518e;font-weight:700}.preview-page-controls{display:flex;align-items:center;gap:6px}.preview-page-controls span{min-width:82px;text-align:center;font-size:12px}.preview-page-controls button:disabled{cursor:not-allowed;opacity:.45}.preview-actions .print-now{background:#0a7aba;color:#fff;border-color:#0a7aba}.memo-sheet{page-break-after:always;break-after:page;width:${pageWidth};min-height:${pageHeight};margin:18px auto;background:#fff;padding:16mm 13mm 14mm 24mm;box-shadow:0 1px 5px #0004;font-size:15px;line-height:1.8}.memo-sheet:last-of-type{page-break-after:auto;break-after:auto}.memo-sheet{break-inside:avoid;page-break-inside:avoid}.memo-header{display:grid;grid-template-columns:1fr 1.1fr 1fr;align-items:start;padding-left:10mm}.purchase-memo-header{grid-template-columns:1.08fr 1fr 1.08fr;column-gap:10mm;padding-left:6mm}.government{font-size:23px;font-weight:700;line-height:1.35;text-align:right}.government-lines{display:inline-block;text-align:center;white-space:nowrap}.government-lines span{display:block;font-size:18px;text-align:center;margin-top:1mm}.purchase-memo-header .memo-title{padding-top:9px}.purchase-memo-header .memo-meta{padding-top:1mm;font-weight:700}.entry-memo-header .memo-meta{font-weight:700}.memo-title{text-align:center;padding-top:13px}.memo-title h1{margin:0;font-size:26px;line-height:1.3}.memo-title p{margin:5px 0 0;font-size:15px}.memo-title .transfer-financial-number{margin-top:2px;font-weight:700}.memo-meta{text-align:left;font-size:17px;line-height:1.85}.memo-meta p{margin:0}.delivery-meta{text-align:right;direction:rtl}.memo-intro{margin:23px 0 5px;text-align:center;font-size:18px}.transfer-intro{text-align:right;line-height:1.7}.transfer-signatures{display:grid;grid-template-columns:1fr 1fr;gap:20mm 25mm;margin-top:18mm;font-size:15px}.transfer-signatures>div{min-height:28mm;text-align:center}.transfer-signatures>div:nth-child(2),.transfer-signatures>div:nth-child(4){text-align:right}.transfer-footer{font-size:15px;line-height:1.8}.memo-reference{margin:0 0 21px;text-align:center;font-size:17px;line-height:1.9}.delivery-table th,.delivery-table td{padding:2px 1px}.delivery-table th.delivery-serial-header{writing-mode:vertical-rl;text-orientation:mixed;transform:rotate(180deg);white-space:nowrap}.delivery-intro,.delivery-reference{text-align:right}.delivery-footer{font-size:14px;line-height:1.55}.delivery-footer p{margin:2mm 0}.delivery-condition,.delivery-stock-note{text-align:right}.delivery-reference-number{font-weight:700}.delivery-recipient{position:relative;left:-10%;width:48%;margin:5mm auto 2mm 0;text-align:right;direction:rtl;line-height:1.4}.delivery-storekeeper{position:relative;left:-10%;width:48%;margin:2mm auto 0 0;text-align:right;direction:rtl;line-height:1.4}.delivery-divider{height:0;border:0;border-top:1px solid #000;margin:1mm 0 2mm}.official-table{width:100%;border-collapse:collapse;table-layout:fixed}.official-table th,.official-table td{border:1px solid #000;text-align:center;vertical-align:middle;padding:3px}.official-table thead{display:table-header-group}.official-table tr{break-inside:avoid;page-break-inside:avoid}.official-table th{font-size:15px;font-weight:700;line-height:1.25}.official-table td{height:25px;font-size:14px}.price-grid-cell{padding:0!important}.price-grid-cell>div{display:grid;direction:rtl;width:100%;height:100%}.price-grid-6>div{grid-template-columns:repeat(6,1fr)}.price-grid-8>div{grid-template-columns:repeat(8,1fr)}.price-grid-cell span{display:flex;align-items:center;justify-content:center;min-height:100%;border-left:1px solid #000;padding:3px 1px}.price-grid-cell span:last-child{border-left:0}.official-table .item-name{text-align:right;font-weight:700}.transfer-table{font-size:12px;direction:rtl}.transfer-table th,.transfer-table td{padding:2px 1px}.transfer-table .transfer-name,.transfer-table .transfer-material-name{font-weight:700;text-align:center}.transfer-table th{vertical-align:middle}.transfer-table th{font-size:11px;line-height:1.1}.transfer-table td{height:23px;font-size:11px}.transfer-table .item-name{text-align:center}.transfer-table th.serial-column-title{width:10%;padding:2px 1px;white-space:normal}.official-table th.serial-column-title span{display:inline-block;white-space:nowrap;line-height:1.15;direction:rtl}.memo-footer{font-size:17px;line-height:2}.memo-footer p{margin:6px 0}.total-line{display:flex;justify-content:center;gap:12px;margin:9mm 0 13mm}.signature-area{display:grid;grid-template-columns:1fr 1fr;gap:90px;margin-top:46mm;font-weight:700}.signature-area p{margin:7px 0}.storekeeper{text-align:center}.recipient{text-align:right}@media print{.preview-page-controls{display:none!important}.memo-sheet{display:flex!important;flex-direction:column}html,body{background:#fff}.preview-toolbar{display:none}.memo-sheet{width:auto;height:${printPageHeight};min-height:${printPageHeight};margin:0;padding:2mm 3mm;box-shadow:none;font-size:12px;line-height:1.25}.memo-sheet:not(.transfer-memo)>.official-table{flex:1 1 auto;min-height:0}.memo-header{padding-left:4mm}.purchase-memo-header{grid-template-columns:1.08fr 1fr 1.08fr;column-gap:6mm;padding-left:2mm}.government{font-size:17px}.government-lines span{font-size:13px;margin-top:.5mm}.purchase-memo-header .memo-title{padding-top:2px}.purchase-memo-header .memo-meta{padding-top:0;font-weight:700}.entry-memo-header .memo-meta{font-weight:700}.memo-title p{margin:2px 0 0;font-size:12px}.memo-meta{font-size:12px;line-height:1.45}.memo-intro{margin:5px 0 2px;font-size:12px}.memo-reference{margin:0 0 5px;font-size:11px;line-height:1.35}.delivery-footer{font-size:11px;line-height:1.35}.delivery-footer p{margin:1mm 0}.delivery-recipient,.delivery-storekeeper{margin-top:2mm;margin-bottom:1mm}.official-table th,.official-table td{border-color:#000!important;padding:1px}.official-table th{font-size:10px;line-height:1.05}.official-table td{height:17px;font-size:10px;line-height:1.05}.price-grid-cell span{padding:1px}.transfer-table th,.transfer-table td{font-size:8px;padding:1px}.transfer-table td{height:16px}.transfer-signatures{gap:3mm 6mm;margin-top:3mm!important;font-size:9px}.transfer-memo .transfer-signature-row{gap:3mm!important}.transfer-memo .transfer-signature-row>div{min-height:12mm!important}.transfer-footer{font-size:9px}.memo-footer{font-size:14px;line-height:1.45}.total-line{margin:4mm 0 6mm}.signature-area{margin-top:28mm}}
  ${purchaseTableStyles}
  ${isTransfer ? ".transfer-memo{padding-left:7mm;padding-right:7mm}.transfer-table{width:100%;margin-inline:auto;position:relative;left:0}.transfer-serial-header{width:4%;padding:1px!important;white-space:nowrap}.transfer-serial-header>span{display:block}.transfer-serial-word{writing-mode:vertical-rl;text-orientation:mixed;transform:rotate(180deg);margin:1px auto 0;font-size:.9em}.transfer-total-prefix{border-left:0!important}.transfer-total-unit-price{border-right:0!important}@media print{.transfer-memo{height:210mm!important;min-height:210mm!important;padding:5mm 7mm 4mm!important;overflow:hidden!important;font-size:10px!important;line-height:1.1!important;break-after:avoid!important;page-break-after:avoid!important}.transfer-memo .memo-header{min-height:16mm!important;margin-bottom:2mm!important}.transfer-memo .memo-title h1{font-size:18px!important}.transfer-memo .memo-meta{font-size:10px!important;line-height:1.2!important}.transfer-memo .transfer-intro{margin:2mm 0!important;font-size:10px!important;line-height:1.15!important}.transfer-memo .transfer-table{font-size:8px!important}.transfer-memo .transfer-table th{font-size:7px!important;line-height:1!important;padding:0!important}.transfer-memo .transfer-table td{font-size:8px!important;height:12px!important;padding:0!important;line-height:1!important}.transfer-memo .price-grid-cell span{padding:0!important}.transfer-memo .transfer-footer{font-size:8px!important;line-height:1.1!important}.transfer-memo .transfer-signatures{gap:1mm!important;margin-top:2mm!important}.transfer-memo .transfer-signature-row{gap:4mm!important}.transfer-memo .transfer-signature-row>div{min-height:8mm!important}.transfer-memo .transfer-signature-row p{margin:1px 0!important}.transfer-memo .transfer-receipt{margin:1mm 0!important}}" : ""}
  ${isPurchase ? ".purchase-footer{font-size:18px;line-height:1.6}@media print{.purchase-footer{font-size:12px;line-height:1.35}}" : ""}
  ${isEntry ? ".entry-footer{font-size:18px;line-height:1.6}@media print{.entry-footer{font-size:12px;line-height:1.35}}" : ""}
  .delivery-intro,.delivery-reference{font-size:20px}.delivery-recipient,.delivery-storekeeper{direction:rtl;text-align:right}
  @media print{
    @page{margin:0}
    .preview-toolbar{display:none!important}
    .memo-sheet{display:block!important;width:${pageWidth};height:${pageHeight};min-height:${pageHeight};margin:0;background:#fff;box-shadow:none;padding:16mm 13mm 14mm 24mm;font-size:15px;line-height:1.8}
    .memo-header{padding-left:10mm}
    .purchase-memo-header{grid-template-columns:1.08fr 1fr 1.08fr;column-gap:10mm;padding-left:6mm}
    .government{font-size:23px}.government-lines span{font-size:18px;margin-top:1mm}
    .purchase-memo-header .memo-title{padding-top:9px}.purchase-memo-header .memo-meta{padding-top:1mm}
    .memo-title{padding-top:13px}.memo-title h1{font-size:26px}.memo-title p{margin:5px 0 0;font-size:15px}
    .memo-meta{font-size:17px;line-height:1.85}
    .memo-intro{margin:23px 0 5px;font-size:18px}.memo-reference{margin:0 0 21px;font-size:17px;line-height:1.9}
    .delivery-intro,.delivery-reference{font-size:20px}
    .transfer-signatures{gap:20mm 25mm;margin-top:18mm;font-size:15px}.transfer-footer{font-size:15px;line-height:1.8}
    .official-table th,.official-table td{padding:3px}.official-table th{font-size:15px;line-height:1.25}.official-table td{height:25px;font-size:14px}
    .transfer-table{font-size:12px}.transfer-table th,.transfer-table td{padding:2px 1px}.transfer-table th{font-size:11px;line-height:1.1}.transfer-table td{height:23px;font-size:11px}
    .memo-footer{font-size:17px;line-height:2}.memo-footer p{margin:6px 0}.total-line{margin:9mm 0 13mm}.signature-area{margin-top:46mm}
    .delivery-footer{font-size:14px;line-height:1.55}.delivery-footer p{margin:2mm 0}
  }</style></head><body>
  <header class="preview-toolbar"><div><strong>معاينة قبل الطباعة — ${title}</strong><span>كل صفحة تحتوي على 11 بندًا. تنقّل بين الصفحات ثم اضغط «إرسال إلى الطابعة».</span></div><div class="preview-actions"><div class="preview-page-controls"><button id="previous-page" type="button">السابق</button><span id="page-indicator">صفحة 1 من ${pageItems.length}</span><button id="next-page" type="button">التالي</button></div><button id="close-preview" type="button">إغلاق</button><button id="print-now" class="print-now" type="button">إرسال إلى الطابعة</button></div></header>
  ${pages}
  <script>const pages=Array.from(document.querySelectorAll(".memo-sheet"));let currentPage=0;const previousPage=document.getElementById("previous-page"),nextPage=document.getElementById("next-page"),pageIndicator=document.getElementById("page-indicator");const showPage=(index)=>{currentPage=Math.max(0,Math.min(index,pages.length-1));pages.forEach((page,pageIndex)=>{page.style.display=pageIndex===currentPage?"block":"none"});pageIndicator.textContent="صفحة "+(currentPage+1)+" من "+pages.length;previousPage.disabled=currentPage===0;nextPage.disabled=currentPage===pages.length-1};previousPage.addEventListener("click",()=>showPage(currentPage-1));nextPage.addEventListener("click",()=>showPage(currentPage+1));document.getElementById("print-now").addEventListener("click",()=>{pages.forEach(page=>{page.style.display="block"});window.focus();window.print();showPage(currentPage)});document.getElementById("close-preview").addEventListener("click",()=>window.close());showPage(0);window.focus()</script></body></html>`;
}

export function printMemo(memo: PrintableMemo, reservedPage?: Window) {
  const classification = resolvePrintClassification(memo);
  const title =
    classification === "purchase"
      ? "مذكرة استلام"
      : classification === "return"
        ? "مذكرة إدخال"
        : classification === "transfer"
          ? "محضر تركيب وتنسيق"
          : "مذكرة تسليم";
  const page = reservedPage ?? openPrintWindow(title);
  if (!page) return false;
  page.document.open?.();
  page.document.write(buildMemoPrintHtml(memo));
  page.document.close();
  page.focus?.();
  return true;
}
