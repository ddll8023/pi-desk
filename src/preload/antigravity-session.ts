/** 仅桥接 Antigravity 会话命令、能力探测、额度查询和定向事件，不暴露通用 IPC。 */
import { ipcRenderer, type IpcRendererEvent } from 'electron'
import {
  AGY_PROBE,
  AGY_SESSION_COMMAND,
  AGY_SESSION_EVENT,
  AGY_USAGE,
  type AgySessionApi,
  type AgySessionEvent
} from '../shared/antigravity-session-api'

export const agySessionApi: AgySessionApi = {
  agyProbe: (force = false) => ipcRenderer.invoke(AGY_PROBE, force === true),
  agyUsage: (force = false) => ipcRenderer.invoke(AGY_USAGE, force === true),
  agySessionCommand: command => ipcRenderer.invoke(AGY_SESSION_COMMAND, command),
  onAgySessionEvent(listener) {
    const receive = (_event: IpcRendererEvent, payload: AgySessionEvent): void => listener(payload)
    ipcRenderer.on(AGY_SESSION_EVENT, receive)
    return () => ipcRenderer.removeListener(AGY_SESSION_EVENT, receive)
  }
}
