// مهلة تعديل المذكرة لأمين السر.
//
// افتراض: لا يوجد دور «أمين سر» (secretary) في مخطط قاعدة البيانات
// (الأدوار: user / warehouse_keeper / data_entry / reviewer / admin)،
// ولا يُسمح بتغيير المخطط، لذلك يُقابل «أمين السر» دور warehouse_keeper
// (أمين مستودع) في هذا القيد. إن أُضيف دور أمين سر لاحقًا يكفي توسيع
// شرط الدور المقيَّد هنا.
//
// القاعدة: warehouse_keeper يعدّل المذكرة خلال شهر تقويمي واحد من
// createdAt فقط (الحدّ نفسه مشمول)، وبعد ذلك يُمنع. admin وdata_entry
// بلا حدّ زمني، وreviewer وuser لا يعدّلان أصلًا.
//
// يُحسب الموعد النهائي بالتوقيت العالمي (UTC) حتى يتطابق قرار الخادم
// مع قرار الواجهة مهما اختلفت المنطقة الزمنية لأيٍّ منهما، مع الحفاظ
// على وقت الإنشاء وتقليص اليوم إلى آخر يوم في الشهر التالي عند الحاجة
// (31 كانون الثاني ← 28/29 شباط).

export type MemoEditRole =
  | "user"
  | "warehouse_keeper"
  | "data_entry"
  | "reviewer"
  | "admin";

export type MemoEditDateInput = Date | string | number | null | undefined;

const UNLIMITED_ROLES: ReadonlySet<string> = new Set(["admin", "data_entry"]);
const WINDOW_LIMITED_ROLE = "warehouse_keeper";

function toValidDate(value: MemoEditDateInput): Date | null {
  if (value === null || value === undefined) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * آخر لحظة يجوز فيها للدور المقيَّد تعديل مذكرة أُنشئت في `createdAt`:
 * بعد شهر تقويمي واحد، مع تقليص اليوم إلى نهاية الشهر التالي إن لزم
 * (31 كانون الثاني ← 28 شباط، أو 29 في السنة الكبيسة).
 * يعيد null إذا كان تاريخ الإنشاء غير صالح.
 */
export function memoEditDeadline(createdAt: MemoEditDateInput): Date | null {
  const created = toValidDate(createdAt);
  if (!created) return null;

  const targetMonthIndex =
    created.getUTCFullYear() * 12 + created.getUTCMonth() + 1;
  const targetYear = Math.floor(targetMonthIndex / 12);
  const targetMonth = targetMonthIndex % 12;
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, targetMonth + 1, 0)
  ).getUTCDate();
  const targetDay = Math.min(created.getUTCDate(), lastDayOfTargetMonth);

  return new Date(
    Date.UTC(
      targetYear,
      targetMonth,
      targetDay,
      created.getUTCHours(),
      created.getUTCMinutes(),
      created.getUTCSeconds(),
      created.getUTCMilliseconds()
    )
  );
}

/**
 * هل يجوز لهذا الدور تعديل مذكرة أُنشئت في `createdAt` عند لحظة `now`؟
 * admin وdata_entry: دائمًا. warehouse_keeper (أمين السر): حتى الموعد
 * النهائي شاملًا. غيرهم: أبدًا. تاريخ إنشاء غير صالح يمنع الدور
 * المقيَّد (إغلاق آمن) ولا يؤثر في الأدوار غير المقيَّدة.
 */
export function canEditMemo(
  role: string | null | undefined,
  createdAt: MemoEditDateInput,
  now: MemoEditDateInput = new Date()
): boolean {
  const normalizedRole = String(role ?? "").trim().toLowerCase();
  if (UNLIMITED_ROLES.has(normalizedRole)) return true;
  if (normalizedRole !== WINDOW_LIMITED_ROLE) return false;

  const deadline = memoEditDeadline(createdAt);
  const current = toValidDate(now);
  if (!deadline || !current) return false;
  return current.getTime() <= deadline.getTime();
}
