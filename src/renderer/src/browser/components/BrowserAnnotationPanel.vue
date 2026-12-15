<!-- 浏览器原位批注浮层：固定画面与网页共用视口，工具与意见悬浮展示，不挤压内容。 -->
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import AppButton from '../../ui/AppButton.vue'
import { useBrowserAnnotationsStore } from '../stores/browser-annotations'
import type { BrowserAnnotationDocument } from '../stores/browser-annotations'

const props = defineProps<{
  readonly document: BrowserAnnotationDocument
  readonly tabKey: string
}>()
const emit = defineEmits<{ close: []; recapture: [] }>()
const annotations = useBrowserAnnotationsStore()
const mode = ref<'point' | 'rect'>('point')
const localError = ref<string | null>(null)
const feedback = ref('')
const downloadAvailable = ref(false)
const busy = ref(false)
const image = ref<HTMLImageElement | null>(null)
const stage = ref<HTMLElement | null>(null)
const viewport = ref<HTMLElement | null>(null)
const viewportSize = ref({ width: 0, height: 0 })
const selectedId = ref<number | null>(null)
const editorOpen = ref(false)
const listOpen = ref(false)
const editorInput = ref<HTMLTextAreaElement | null>(null)
const controlId = useId()
let resizeObserver: ResizeObserver | null = null
const selectedAnnotation = computed(() => props.document.annotations.find(item => item.id === selectedId.value))
const imageSize = ref({ width: 1000, height: 1000 })
const imageScale = computed(() => Math.max(1, imageSize.value.width / 1000))
const start = ref<{ x: number; y: number } | null>(null)
const cursor = ref<{ x: number; y: number } | null>(null)
const hasAnnotations = computed(() => props.document.annotations.length > 0)
/** 容器变窄或变矮时等比容纳截图，不改变其坐标系，也不为编辑面板让出空间。 */
const imageBounds = computed(() => {
  const fit = Math.min(viewportSize.value.width / imageSize.value.width, viewportSize.value.height / imageSize.value.height)
  const width = imageSize.value.width * fit
  const height = imageSize.value.height * fit
  return { left: (viewportSize.value.width - width) / 2, top: (viewportSize.value.height - height) / 2, width, height }
})
const stageStyle = computed(() => {
  const bounds = imageBounds.value
  return { left: `${bounds.left}px`, top: `${bounds.top}px`, width: `${bounds.width}px`, height: `${bounds.height}px` }
})
const editorStyle = computed(() => {
  const bounds = imageBounds.value
  const item = selectedAnnotation.value
  const width = Math.min(320, Math.max(0, viewportSize.value.width - 24))
  const height = Math.min(280, Math.max(0, viewportSize.value.height - 100))
  const x = bounds.left + (item?.x ?? 0) * bounds.width
  const y = bounds.top + (item?.y ?? 0) * bounds.height
  const right = x + (item?.width ?? 0) * bounds.width
  // 优先在选区右侧，其次左侧；空间不足时移到选区下方并限制在视口内。
  const left = right + width + 24 <= viewportSize.value.width ? right + 12
    : x - width - 12 >= 12 ? x - width - 12 : x
  const top = right + width + 24 <= viewportSize.value.width || x - width - 12 >= 12
    ? y : y + (item?.height ?? 0) * bounds.height + 12
  return { left: `${Math.max(12, Math.min(left, viewportSize.value.width - width - 12))}px`,
    top: `${Math.max(64, Math.min(top, viewportSize.value.height - height - 12))}px`,
    width: `${width}px`, maxHeight: `${height}px` }
})

onMounted(() => {
  const container = viewport.value
  if (!container) return
  const updateSize = (): void => {
    viewportSize.value = { width: container.clientWidth, height: container.clientHeight }
  }
  updateSize()
  resizeObserver = new ResizeObserver(updateSize)
  resizeObserver.observe(container)
})
onUnmounted(() => resizeObserver?.disconnect())

function position(event: PointerEvent): { x: number; y: number } | null {
  const bounds = stage.value?.getBoundingClientRect()
  if (!bounds || !bounds.width || !bounds.height) return null
  return { x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
    y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)) }
}

function addAtCenter(): void {
  if (busy.value) return
  const id = props.document.annotations.length === 0 ? 1 : props.document.nextId++
  if (props.document.annotations.length === 0) props.document.nextId = 2
  props.document.annotations.push({ id, kind: mode.value,
    x: mode.value === 'point' ? 0.5 : 0.4, y: mode.value === 'point' ? 0.5 : 0.4,
    width: mode.value === 'point' ? 0 : 0.2, height: mode.value === 'point' ? 0 : 0.2, text: '' })
  selectAnnotation(id, true)
}

function onImageLoad(): void {
  const current = image.value
  if (current && current.naturalWidth > 0 && current.naturalHeight > 0) {
    imageSize.value = { width: current.naturalWidth, height: current.naturalHeight }
  }
}

function selectAnnotation(id: number, focusEditor = false): void {
  selectedId.value = id
  editorOpen.value = true
  listOpen.value = false
  if (focusEditor) void nextTick(() => editorInput.value?.focus())
  else stage.value?.focus()
}

function deleteAnnotation(id: number | null | undefined): void {
  if (busy.value || id == null) return
  props.document.annotations = props.document.annotations.filter(item => item.id !== id)
  props.document.nextId = props.document.annotations.length === 0
    ? 1
    : Math.max(...props.document.annotations.map(item => item.id)) + 1
  if (selectedId.value === id) editorOpen.value = false
}

/** 键盘使用原图像素步长；缩放只改变矩形的右边或下边。 */
function onStageKeydown(event: KeyboardEvent): void {
  if (event.target !== stage.value || busy.value) return
  if (event.key === 'Enter') {
    event.preventDefault()
    addAtCenter()
    return
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return
  const item = props.document.annotations.find(entry => entry.id === selectedId.value)
  if (!item) return
  event.preventDefault()
  const dx = (event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0) / imageSize.value.width
  const dy = (event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0) / imageSize.value.height
  const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value))
  const next = event.shiftKey && item.kind === 'rect'
    ? { ...item, width: clamp(item.width + dx, Math.min(1 / imageSize.value.width, 1 - item.x), 1 - item.x),
        height: clamp(item.height + dy, Math.min(1 / imageSize.value.height, 1 - item.y), 1 - item.y) }
    : { ...item, x: clamp(item.x + dx, 0, 1 - item.width), y: clamp(item.y + dy, 0, 1 - item.height) }
  props.document.annotations = props.document.annotations.map(entry => entry.id === item.id ? next : entry)
}

function pointerDown(event: PointerEvent): void {
  if (busy.value || event.button !== 0) return
  const point = position(event)
  if (!point) return
  start.value = point
  cursor.value = point
  stage.value?.focus()
  stage.value?.setPointerCapture(event.pointerId)
}

function pointerMove(event: PointerEvent): void {
  if (start.value) cursor.value = position(event)
}

function pointerUp(event: PointerEvent): void {
  const first = start.value
  const last = position(event)
  start.value = null
  cursor.value = null
  if (!first || !last) return
  const x = Math.min(first.x, last.x)
  const y = Math.min(first.y, last.y)
  const width = Math.abs(last.x - first.x)
  const height = Math.abs(last.y - first.y)
  if (mode.value === 'rect' && (width < 0.005 || height < 0.005)) return
  const id = props.document.annotations.length === 0 ? 1 : props.document.nextId++
  if (props.document.annotations.length === 0) props.document.nextId = 2
  props.document.annotations.push({ id, kind: mode.value,
    x: mode.value === 'point' ? first.x : x, y: mode.value === 'point' ? first.y : y,
    width: mode.value === 'point' ? 0 : width, height: mode.value === 'point' ? 0 : height, text: '' })
  selectAnnotation(id, true)
}

/** 将编号和说明放进同一张图片，粘贴后不依赖原画布。 */
function renderImage(source: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  const width = Math.max(320, source.naturalWidth)
  const height = source.naturalHeight
  const scale = Math.max(1, width / 1000)
  const lineHeight = Math.ceil(24 * scale)
  const xOffset = (width - source.naturalWidth) / 2
  const font = `${15 * scale}px sans-serif`
  const context = canvas.getContext('2d')
  if (!context) throw new Error('无法创建截图画布。')
  context.font = font
  const lines: string[] = []
  for (const item of props.document.annotations) {
    let line = `${item.id}. `
    for (const char of item.text.trim() || '未填写说明') {
      if (char === '\n' || context.measureText(line + char).width > width - 32 * scale) {
        lines.push(line)
        line = ''
        if (char === '\n') continue
      }
      line += char
    }
    lines.push(line)
  }
  canvas.width = width
  canvas.height = height + lineHeight * (lines.length + 2)
  context.fillStyle = '#fff'
  context.fillRect(0, 0, width, canvas.height)
  context.drawImage(source, xOffset, 0)
  context.lineWidth = 3 * scale
  context.strokeStyle = '#e11d48'
  context.font = `bold ${16 * scale}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  for (const item of props.document.annotations) {
    const x = xOffset + item.x * source.naturalWidth
    const y = item.y * height
    if (item.kind === 'rect') context.strokeRect(x, y, item.width * source.naturalWidth, item.height * height)
    const badgeX = Math.max(14 * scale, Math.min(width - 14 * scale, x))
    const badgeY = Math.max(14 * scale, Math.min(height - 14 * scale, y))
    context.fillStyle = '#e11d48'
    context.beginPath()
    context.arc(badgeX, badgeY, 13 * scale, 0, 2 * Math.PI)
    context.fill()
    context.fillStyle = '#fff'
    context.fillText(String(item.id), badgeX, badgeY)
  }
  context.fillStyle = '#172435'
  context.font = font
  context.textAlign = 'left'
  context.fillText('标注说明', 16 * scale, height + lineHeight)
  lines.forEach((line, index) => context.fillText(line, 16 * scale, height + lineHeight * (index + 2)))
  return canvas
}

async function exportImage(destination: 'clipboard' | 'download'): Promise<void> {
  const source = image.value
  const sourceDocument = props.document
  const snapshot = annotations.fingerprint(props.tabKey)
  if (!source?.naturalWidth || !source.naturalHeight || !snapshot || busy.value || !hasAnnotations.value) return
  busy.value = true
  start.value = null
  cursor.value = null
  feedback.value = ''
  localError.value = null
  try {
    const canvas = renderImage(source)
    if (destination === 'clipboard') {
      if (!navigator.clipboard?.write || typeof ClipboardItem === 'undefined') throw new Error('图片剪贴板不可用。')
      const png = new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error('截图编码失败。')), 'image/png'))
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      feedback.value = '已复制标注图片。'
      downloadAvailable.value = false
    } else {
      const link = document.createElement('a')
      link.download = '浏览器批注.png'
      link.href = canvas.toDataURL('image/png')
      if (link.href === 'data:,') throw new Error('截图编码失败。')
      link.click()
      feedback.value = '已发起 PNG 下载。'
    }
    if (annotations.documents[props.tabKey] === sourceDocument) annotations.markExported(props.tabKey, snapshot)
  } catch {
    downloadAvailable.value = true
    localError.value = destination === 'clipboard' ? '复制失败，标注已保留，可下载 PNG。' : '下载失败，标注已保留。'
  } finally {
    busy.value = false
  }
}

watch(() => JSON.stringify(props.document.annotations), () => {
  feedback.value = ''
  localError.value = null
  if (!props.document.annotations.some(item => item.id === selectedId.value)) {
    selectedId.value = null
    editorOpen.value = false
  }
})
watch(() => props.document, () => {
  selectedId.value = null
  editorOpen.value = false
  listOpen.value = false
  downloadAvailable.value = false
  feedback.value = ''
  localError.value = null
})
</script>

<template>
  <section ref="viewport" class="absolute inset-0 z-10 overflow-hidden bg-[var(--color-desk-canvas)]" aria-label="浏览器悬浮批注" :aria-busy="busy">
    <!-- 画面始终占据原网页视口；所有操作面板独立叠加，不压缩画面。 -->
    <div ref="stage" tabindex="0" role="group" aria-label="批注画面，回车添加标注，方向键移动选中标注，Shift 加方向键调整框选大小" class="absolute select-none touch-none focus-visible:outline-2 focus-visible:outline-[var(--color-desk-accent)]" :style="stageStyle" @keydown="onStageKeydown" @pointerdown="pointerDown" @pointermove="pointerMove" @pointerup="pointerUp" @pointercancel="start = null; cursor = null">
      <img ref="image" :src="document.image" alt="待批注的网页截图" class="block w-full h-full" draggable="false" @load="onImageLoad" />
      <svg class="absolute inset-0 w-full h-full pointer-events-none" :viewBox="`0 0 ${imageSize.width} ${imageSize.height}`" aria-hidden="true">
        <g v-for="item in document.annotations" :key="item.id">
          <rect v-if="item.kind === 'rect'" :x="item.x * imageSize.width" :y="item.y * imageSize.height" :width="item.width * imageSize.width" :height="item.height * imageSize.height" fill="none" stroke="#e11d48" :stroke-width="3 * imageScale" />
          <circle :cx="item.x * imageSize.width" :cy="item.y * imageSize.height" :r="13 * imageScale" fill="#e11d48" />
          <text :x="item.x * imageSize.width" :y="item.y * imageSize.height" text-anchor="middle" dominant-baseline="central" fill="white" :font-size="16 * imageScale" font-weight="bold">{{ item.id }}</text>
        </g>
        <rect v-if="start && cursor && mode === 'rect'" :x="Math.min(start.x, cursor.x) * imageSize.width" :y="Math.min(start.y, cursor.y) * imageSize.height" :width="Math.abs(start.x - cursor.x) * imageSize.width" :height="Math.abs(start.y - cursor.y) * imageSize.height" fill="none" stroke="#e11d48" :stroke-width="3 * imageScale" />
      </svg>
      <button v-for="item in document.annotations" :key="`select-${item.id}`" type="button" class="absolute w-7 h-7 rounded-full bg-transparent text-transparent focus-visible:outline-2 focus-visible:outline-[var(--color-desk-accent)]" :style="{ left: `clamp(0px, calc(${item.x * 100}% - 14px), calc(100% - 28px))`, top: `clamp(0px, calc(${item.y * 100}% - 14px), calc(100% - 28px))` }" :aria-label="`编辑批注 ${item.id}`" :aria-pressed="selectedId === item.id" :disabled="busy" @pointerdown.stop @pointerup.stop @click.stop="selectAnnotation(item.id, true)">{{ item.id }}</button>
    </div>

    <div class="absolute top-3 left-3 right-3 flex justify-center pointer-events-none">
      <div class="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-lg border border-[var(--color-desk-border)] bg-[var(--color-desk-surface)] p-1.5 shadow-lg" role="toolbar" aria-label="批注工具">
        <AppButton :variant="mode === 'point' ? 'primary' : 'default'" :disabled="busy" :aria-pressed="mode === 'point'" @click="mode = 'point'">点标注</AppButton>
        <AppButton :variant="mode === 'rect' ? 'primary' : 'default'" :disabled="busy" :aria-pressed="mode === 'rect'" @click="mode = 'rect'">框选</AppButton>
        <AppButton :disabled="busy" :aria-expanded="listOpen" @click="listOpen = !listOpen; editorOpen = false">批注 {{ document.annotations.length }}</AppButton>
        <AppButton :disabled="busy" @click="emit('recapture')">重新截图</AppButton>
        <AppButton :disabled="!hasAnnotations || busy" @click="deleteAnnotation(document.annotations.at(-1)?.id)">撤销最近添加</AppButton>
        <AppButton :disabled="!hasAnnotations || busy" variant="primary" @click="exportImage('clipboard')">复制标注图片</AppButton>
        <AppButton v-if="downloadAvailable" :disabled="!hasAnnotations || busy" @click="exportImage('download')">下载 PNG</AppButton>
        <AppButton :disabled="busy" @click="emit('close')">退出标注</AppButton>
      </div>
    </div>

    <aside v-if="selectedAnnotation && editorOpen && !listOpen" class="absolute z-20 overflow-auto browser-annotation-panel-scroll rounded-lg border border-[var(--color-desk-border)] bg-[var(--color-desk-surface)] p-3 shadow-lg flex flex-col gap-2" :style="editorStyle" :aria-label="`编辑批注 ${selectedAnnotation.id}`" @keydown.esc.stop="editorOpen = false; stage?.focus()">
      <div class="flex items-center justify-between gap-2">
        <label :for="`${controlId}-opinion`" class="text-xs font-medium">{{ selectedAnnotation.id }} · {{ selectedAnnotation.kind === 'point' ? '点标注' : '区域标注' }}</label>
        <AppButton :disabled="busy" aria-label="收起批注编辑框" @click="editorOpen = false; stage?.focus()">收起</AppButton>
      </div>
      <textarea :id="`${controlId}-opinion`" ref="editorInput" v-model="selectedAnnotation.text" :disabled="busy" rows="3" maxlength="512" class="w-full resize-none rounded border border-[var(--color-desk-border)] bg-[var(--color-desk-panel)] p-2 text-xs focus-visible:outline-2 focus-visible:outline-[var(--color-desk-accent)]" placeholder="描述希望修改的内容" />
      <div class="flex items-center justify-between gap-2 text-xs">
        <span class="text-[var(--color-desk-ink-muted)]">收起后用方向键微调位置</span>
        <AppButton :disabled="busy" @click="deleteAnnotation(selectedId)">删除</AppButton>
      </div>
    </aside>

    <aside v-if="listOpen" class="absolute z-20 right-3 top-16 w-80 max-w-[calc(100%_-_24px)] max-h-[calc(100%_-_80px)] overflow-auto browser-annotation-panel-scroll rounded-lg border border-[var(--color-desk-border)] bg-[var(--color-desk-surface)] p-3 shadow-lg flex flex-col gap-2" aria-label="批注列表" @keydown.esc.stop="listOpen = false">
      <div class="flex items-center justify-between"><h3 class="text-xs font-medium">批注列表</h3><AppButton @click="listOpen = false">收起</AppButton></div>
      <p v-if="document.annotations.length === 0" class="text-xs text-[var(--color-desk-ink-muted)]">点击画面或拖出区域，添加批注。</p>
      <AppButton v-for="item in document.annotations" :key="item.id" class="text-left" @click="selectAnnotation(item.id, true)"><span class="block truncate">{{ item.id }} · {{ item.text || '未填写意见' }}</span></AppButton>
    </aside>

    <p v-if="feedback" class="absolute bottom-3 right-3 rounded-lg bg-[var(--color-desk-surface)] px-3 py-2 text-xs shadow" role="status">{{ feedback }}</p>
    <p v-if="localError" class="absolute z-40 bottom-3 left-3 right-3 rounded-lg border border-[var(--color-desk-border)] bg-[var(--color-desk-surface)] p-3 text-xs text-red-500 shadow" role="alert">{{ localError }}</p>
    <p v-else-if="document.annotations.length === 0" class="absolute bottom-3 left-3 rounded-lg bg-[var(--color-desk-surface)] px-3 py-2 text-xs shadow pointer-events-none">画面已固定，点击或拖出区域添加意见。</p>
  </section>
</template>
