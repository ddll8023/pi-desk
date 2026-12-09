/**
 * 已退役扩展名单判定的单元测试。
 *
 * 运行：`npm test`（Node 内置测试运行器，直接跑 TypeScript，无需额外依赖）。
 * 只覆盖判定口径：npm、git、local 三种声明写法与已安装路径都要命中，
 * 名字里包含同一串字符的其他包不能误伤。
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isRetiredExtension } from './retired-extensions.ts'

test('npm 声明与带版本的写法都命中', () => {
  assert.equal(isRetiredExtension('npm:pi-agy-acp'), true)
  assert.equal(isRetiredExtension('npm:pi-agy-acp@0.2.0'), true)
})

test('git 与 local 声明按路径命中', () => {
  assert.equal(isRetiredExtension('git:github.com/mariozechner/pi-agy-acp'), true)
  assert.equal(isRetiredExtension('/home/user/.pi/extensions/pi-agy-acp'), true)
  assert.equal(isRetiredExtension('C:\\Users\\me\\agent\\extensions\\pi-agy-acp'), true)
})

test('已安装路径单独命中，空值跳过', () => {
  assert.equal(isRetiredExtension('npm:some-other', '/x/packages/pi-agy-acp'), true)
  assert.equal(isRetiredExtension('npm:some-other', null, undefined), false)
})

test('名字里含同一串字符的其他包不误伤', () => {
  assert.equal(isRetiredExtension('npm:my-pi-agy-acp'), false)
  assert.equal(isRetiredExtension('npm:pi-agy-acp-extra'), false)
  assert.equal(isRetiredExtension('npm:pi-agy'), false)
})

test('已移除的 skill-guard 旧副本按路径退役，同串名不误伤', () => {
  assert.equal(isRetiredExtension('/home/user/.pi/extensions/skill-guard'), true)
  assert.equal(isRetiredExtension('C:\\Users\\me\\agent\\extensions\\skill-guard\\index.ts'), true)
  assert.equal(isRetiredExtension('npm:my-skill-guard'), false)
  assert.equal(isRetiredExtension('npm:skill-guard-extra'), false)
})
