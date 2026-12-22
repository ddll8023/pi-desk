/**
 * 风格取样（薄适配）：取样规则的唯一维护源在 memory-manager-web/server/style-sampling.mjs，
 * 同目录 vendor/style-sampling.mjs 由 scripts/sync-style-sampling.mjs 同步并带源指纹头，勿手改。
 * 本文件只保留导出面与类型入口，tools.ts 的调用方式不感知规则来自哪个仓库。
 */
export { STYLE_SAMPLE_DEFAULTS, collectStyleSamples, isIsoTimestamp, sampleKey } from './vendor/style-sampling.mjs'
export type { StyleSamplingProject, StyleSamplingRequest } from './vendor/style-sampling.mjs'
