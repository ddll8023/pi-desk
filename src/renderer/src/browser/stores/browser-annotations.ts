/** 浏览器截图批注按标签留在内存；关闭标签时释放对应画面与意见。 */
import { defineStore } from 'pinia'
import { reactive } from 'vue'

export interface BrowserAnnotation {
  readonly id: number
  readonly kind: 'point' | 'rect'
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
  text: string
}

export interface BrowserAnnotationDocument {
  readonly image: string
  readonly url: string
  annotations: BrowserAnnotation[]
  visible: boolean
  nextId: number
  exportedFingerprint: string | null
}

export const useBrowserAnnotationsStore = defineStore('browser-annotations', () => {
  const documents = reactive<Record<string, BrowserAnnotationDocument>>({})

  function replace(tabKey: string, image: string, url: string): void {
    documents[tabKey] = { image, url, annotations: [], visible: true, nextId: 1, exportedFingerprint: null }
  }

  function remove(tabKey: string): void {
    delete documents[tabKey]
  }

  function fingerprint(tabKey: string): string | null {
    const doc = documents[tabKey]
    return doc ? JSON.stringify(doc.annotations) : null
  }

  function hasUnexported(tabKey: string): boolean {
    const doc = documents[tabKey]
    return !!doc && doc.annotations.length > 0 && fingerprint(tabKey) !== doc.exportedFingerprint
  }

  function markExported(tabKey: string, snapshot: string): void {
    const doc = documents[tabKey]
    if (doc && fingerprint(tabKey) === snapshot) doc.exportedFingerprint = snapshot
  }

  return { documents, replace, remove, fingerprint, hasUnexported, markExported }
})
