/**
 * `x.y.z` 形式的版本比较，供版本检查与扩展就绪判定共用。
 *
 * 边界：只认三段数字加可选预发布／构建后缀；解析不出时返回 `null`，由调用方按「无法比较」处理，
 * 不用默认值冒充结论。预发布后缀不参与大小判定，同一三段版本视为相等。
 */

/** 比较两个版本号：`left` 大于 `right` 返回 1，小于返回 -1，相等返回 0，无法解析返回 null。 */
export function compareVersions(left: string, right: string): number | null {
  const parse = (value: string): readonly number[] | null => {
    const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(value.trim())
    if (match === null) return null
    return [Number(match[1]), Number(match[2]), Number(match[3])]
  }
  const a = parse(left)
  const b = parse(right)
  if (a === null || b === null) return null
  for (let index = 0; index < 3; index += 1) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0)
    if (difference !== 0) return difference > 0 ? 1 : -1
  }
  return 0
}
