/**
 * 后台任务契约的校验单元测试。
 *
 * 运行：`npm test`（Node 内置测试运行器，直接跑 TypeScript）。
 * 只覆盖跨进程边界：越界字段与未知字段必须判为不合规，界面据此丢弃整帧，
 * 不把半份快照当成本会话的事实。进程启停行为属于集成路径，不在这里模拟。
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BACKGROUND_OUTPUT_MAX_LINES,
  isBackgroundOutputRequest,
  isBackgroundStopRequest,
  isBackgroundTasksSnapshot,
  isBackgroundTaskView
} from './runtime/background.ts'

/** 一条合法的后台任务快照；各用例在它之上做单点改动。 */
function task(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    taskId: 'bg_0123456789abcdefghij',
    label: '前端',
    command: 'npm run dev',
    pid: 4321,
    port: 5173,
    startedAt: 1_766_000_000_000,
    endedAt: null,
    phase: 'running',
    exitCode: null,
    ...overrides
  }
}

function snapshot(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return { runtimeId: 7, tasks: [task()], ...overrides }
}

test('合法任务与快照通过校验', () => {
  assert.equal(isBackgroundTaskView(task()), true)
  assert.equal(isBackgroundTasksSnapshot(snapshot()), true)
})

test('桥接层补上的 runId 可以被接受，也可以缺失', () => {
  assert.equal(isBackgroundTasksSnapshot(snapshot({ runId: 3 })), true)
  assert.equal(isBackgroundTasksSnapshot(snapshot({ runId: null })), true)
  assert.equal(isBackgroundTasksSnapshot(snapshot({ runId: 0 })), false)
})

test('未知字段整帧拒绝，不再向前兼容半份载荷', () => {
  assert.equal(isBackgroundTaskView(task({ extra: 1 })), false)
  assert.equal(isBackgroundTasksSnapshot(snapshot({ extra: 1 })), false)
})

test('任务标识只接受固定字符集与长度', () => {
  assert.equal(isBackgroundTaskView(task({ taskId: '' })), false)
  assert.equal(isBackgroundTaskView(task({ taskId: 'bg 01' })), false)
  assert.equal(isBackgroundTaskView(task({ taskId: 'x'.repeat(65) })), false)
})

test('端口、pid 与阶段都有明确边界', () => {
  assert.equal(isBackgroundTaskView(task({ port: 0 })), false)
  assert.equal(isBackgroundTaskView(task({ port: 65536 })), false)
  assert.equal(isBackgroundTaskView(task({ pid: null })), true)
  assert.equal(isBackgroundTaskView(task({ phase: 'unknown' })), false)
})

test('退出码允许 Windows 的 32 位异常码，但不接受浮点与越界', () => {
  assert.equal(isBackgroundTaskView(task({ phase: 'failed', exitCode: 3_221_225_477 })), true)
  assert.equal(isBackgroundTaskView(task({ exitCode: -1 })), true)
  assert.equal(isBackgroundTaskView(task({ exitCode: 1.5 })), false)
  assert.equal(isBackgroundTaskView(task({ exitCode: 5_000_000_000 })), false)
})

test('停止请求只接受目标与任务标识', () => {
  const target = { runId: 1, runtimeId: 2 }
  assert.equal(isBackgroundStopRequest({ target, taskId: 'bg_0123456789abcdefghij' }), true)
  assert.equal(isBackgroundStopRequest({ target, taskId: 'bg_01', extra: true }), false)
  assert.equal(isBackgroundStopRequest({ target, taskId: 'bad id' }), false)
  assert.equal(isBackgroundStopRequest({ target: { runId: 0, runtimeId: 2 }, taskId: 'bg_01' }), false)
})

test('输出读取的行数不得超过上限', () => {
  const target = { runId: 1, runtimeId: 2 }
  const taskId = 'bg_0123456789abcdefghij'
  assert.equal(isBackgroundOutputRequest({ target, taskId, lines: 60 }), true)
  assert.equal(isBackgroundOutputRequest({ target, taskId, lines: BACKGROUND_OUTPUT_MAX_LINES }), true)
  assert.equal(isBackgroundOutputRequest({ target, taskId, lines: BACKGROUND_OUTPUT_MAX_LINES + 1 }), false)
  assert.equal(isBackgroundOutputRequest({ target, taskId, lines: 0 }), false)
})
