/**
 * ISO 日期（YYYY-MM-DD）解析与合法性判断的唯一实现。
 *
 * 供 AppDateField 的月历游标与风格编辑的样本日期校验共用：两者必须同口径判定，
 * 否则会出现输入框有值但月历视为未选的不一致。只接受真实存在的自然日（2 月 30 日这类溢出返回 null）。
 */

/** 解析 YYYY-MM-DD 为本地日期；格式不符或日期溢出（如 2 月 30 日）返回 null。 */
export function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match === null) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null
  return date
}

/** 是否为合法且真实存在的 YYYY-MM-DD 日期。 */
export function isValidIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null
}
