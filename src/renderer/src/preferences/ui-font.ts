/** 界面字号：把用户选择的像素值写入 `--ui-font-size`。界面字号均由该变量换算，布局尺寸保持原值。 */
export function applyUiFontSize(px: number): void {
  document.documentElement.style.setProperty('--ui-font-size', `${px}px`)
}
