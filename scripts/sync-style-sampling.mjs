/**
 * 同步并校验风格取样的唯一维护源：memory-manager-web/server/style-sampling.mjs
 * → src/sdk-host/memory/vendor/style-sampling.mjs。
 *
 * 用法：
 *   node scripts/sync-style-sampling.mjs            从源仓库读取并写出 vendor 文件与指纹头
 *   node scripts/sync-style-sampling.mjs --check    只校验现有 vendor 与指纹（构建前执行），不写文件
 *   --source <path> 可覆盖源路径（默认为兄弟仓库 ../memory-manager-web/server/style-sampling.mjs）
 * 指纹为源文件内容的 SHA-256，写在 vendor 文件首行注释里；vendor 其余内容与源文件逐字节一致。
 * 构建机器上源仓库不可见时，--check 只做降级校验：锚定完整指纹头并要求正文含关键导出与非空。
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const target = join(projectRoot, 'src/sdk-host/memory/vendor/style-sampling.mjs')
const args = process.argv.slice(2)
const check = args.includes('--check')
const sourceIndex = args.indexOf('--source')
const header = (hash) => `// 唯一源：memory-manager-web/server/style-sampling.mjs（sha256 ${hash}）；由 scripts/sync-style-sampling.mjs 同步，勿手改。\n`
const HEADER_SHAPE = /^\/\/ 唯一源：memory-manager-web\/server\/style-sampling\.mjs（sha256 [0-9a-f]{64}）；由 scripts\/sync-style-sampling\.mjs 同步，勿手改。\n/
const REQUIRED_EXPORTS = ['export function collectStyleSamples', 'export function sampleKey', 'export function isIsoTimestamp']

const digest = (text) => createHash('sha256').update(text, 'utf8').digest('hex')

function sourcePath() {
  if (sourceIndex === -1) return resolve(join(projectRoot, '..', 'memory-manager-web', 'server', 'style-sampling.mjs'))
  const value = args[sourceIndex + 1]
  if (!value || value.startsWith('--')) throw new Error('--source 需要一个路径参数')
  return resolve(value)
}

/** 降级校验：源仓库不可见时确认产物结构仍完整，不假装与源一致。 */
function looksComplete(text) {
  return text.length > 1000 && HEADER_SHAPE.test(text) && REQUIRED_EXPORTS.every((marker) => text.includes(marker))
}

async function main() {
  const source = sourcePath()
  let sourceText
  try {
    sourceText = await readFile(source, 'utf8')
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error
    if (check) {
      const current = await readFile(target, 'utf8').catch(() => null)
      if (current !== null && looksComplete(current)) {
        console.log(`源仓库不在本机（${source}）；已确认 vendor 产物带完整指纹头与关键导出。`)
        return
      }
      throw new Error(`源仓库不在本机（${source}），且 vendor 产物缺失或不完整：${target}`)
    }
    throw new Error(`找不到风格取样唯一源：${source}`)
  }
  const expected = header(digest(sourceText)) + sourceText
  if (check) {
    const current = await readFile(target, 'utf8').catch(() => null)
    if (current !== expected) {
      throw new Error('style-sampling vendor 与唯一源不一致：请运行 node scripts/sync-style-sampling.mjs 重新同步')
    }
    console.log('style-sampling vendor 与唯一源指纹一致。')
    return
  }
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, expected, 'utf8')
  console.log(`已同步 style-sampling vendor（sha256 ${digest(sourceText)}）。`)
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
