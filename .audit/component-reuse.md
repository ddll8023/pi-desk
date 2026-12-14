# 组件复用审查 · 工作底稿

- 目标项目：`H:\code\pi-desk`
- 生成时间：2026-12-14 09:24:06
- 扫描文件：532
- 候选命中：3935（**需逐条判定，非最终结论**）
- 已沉淀组件：25 个（索引：`components/_index.md`）

> 由 `audit_component_reuse.py` 自动生成。仅做静态文本检索，不解析 AST、
> 不执行目标代码、不启动服务；所有命中须经语义复核才能定性。

## 一、命中清单（逐条判定）

### general（549）

1. `docs\项目地图.html:1207` — `native-input-text`
   - 源码：`<div class="sidebar-controls"><div><label class="sr-only" for="search">搜索模块、功能或路径</label><input class="search" id="search" type="search" placeholder="搜索功能、模块或路径`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2. `docs\项目地图.html:1209` — `native-button`
   - 源码：`<button type="button" class="text-button" id="reset" hidden>清除搜索与筛选</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3. `docs\项目地图.html:1209` — `duplicate-implementation`
   - 源码：`<button type="button" class="text-button" id="reset" hidden>清除搜索与筛选</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
4. `docs\项目地图.html:1215` — `native-button`
   - 源码：`<button id="tab-map" type="button" class="tab" role="tab" data-view="map" aria-controls="view-map" aria-selected="false" tabindex="-1">功能地图</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
5. `docs\项目地图.html:1215` — `duplicate-implementation`
   - 源码：`<button id="tab-map" type="button" class="tab" role="tab" data-view="map" aria-controls="view-map" aria-selected="false" tabindex="-1">功能地图</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
6. `docs\项目地图.html:1216` — `native-button`
   - 源码：`<button id="tab-matrix" type="button" class="tab" role="tab" data-view="matrix" aria-controls="view-matrix" aria-selected="false" tabindex="-1">功能矩阵</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
7. `docs\项目地图.html:1216` — `duplicate-implementation`
   - 源码：`<button id="tab-matrix" type="button" class="tab" role="tab" data-view="matrix" aria-controls="view-matrix" aria-selected="false" tabindex="-1">功能矩阵</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
8. `docs\项目地图.html:1217` — `native-button`
   - 源码：`<button id="tab-runtime" type="button" class="tab" role="tab" data-view="runtime" aria-controls="view-runtime" aria-selected="false" tabindex="-1">运行全貌</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
9. `docs\项目地图.html:1217` — `duplicate-implementation`
   - 源码：`<button id="tab-runtime" type="button" class="tab" role="tab" data-view="runtime" aria-controls="view-runtime" aria-selected="false" tabindex="-1">运行全貌</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
10. `docs\项目地图.html:1218` — `native-button`
   - 源码：`<button id="tab-flows" type="button" class="tab" role="tab" data-view="flows" aria-controls="view-flows" aria-selected="false" tabindex="-1">关键流程</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
11. `docs\项目地图.html:1218` — `duplicate-implementation`
   - 源码：`<button id="tab-flows" type="button" class="tab" role="tab" data-view="flows" aria-controls="view-flows" aria-selected="false" tabindex="-1">关键流程</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
12. `docs\项目地图.html:1226` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
13. `docs\项目地图.html:1226` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
14. `docs\项目地图.html:1227` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
15. `docs\项目地图.html:1227` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
16. `docs\项目地图.html:1228` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
17. `docs\项目地图.html:1228` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
18. `docs\项目地图.html:1229` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
19. `docs\项目地图.html:1229` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
20. `docs\项目地图.html:1230` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
21. `docs\项目地图.html:1230` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
22. `docs\项目地图.html:1233` — `native-button`
   - 源码：`<div class="canvas-foot"><span id="map-caption"></span><button type="button" class="text-button" data-detail>查看详情 ↓</button></div>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
23. `docs\项目地图.html:1233` — `duplicate-implementation`
   - 源码：`<div class="canvas-foot"><span id="map-caption"></span><button type="button" class="text-button" data-detail>查看详情 ↓</button></div>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
24. `docs\项目地图.html:1246` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
25. `docs\项目地图.html:1246` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
26. `docs\项目地图.html:1247` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
27. `docs\项目地图.html:1247` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
28. `docs\项目地图.html:1248` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
29. `docs\项目地图.html:1248` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
30. `docs\项目地图.html:1249` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
31. `docs\项目地图.html:1249` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
32. `docs\项目地图.html:1250` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
33. `docs\项目地图.html:1250` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
34. `docs\项目地图.html:1253` — `native-button`
   - 源码：`<div class="canvas-foot"><span>点击查看包含模块与来源边界</span><button type="button" class="text-button" data-detail>查看详情 ↓</button></div>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
35. `docs\项目地图.html:1253` — `duplicate-implementation`
   - 源码：`<div class="canvas-foot"><span>点击查看包含模块与来源边界</span><button type="button" class="text-button" data-detail>查看详情 ↓</button></div>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
36. `docs\项目地图.html:1264` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
37. `docs\项目地图.html:1264` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
38. `docs\项目地图.html:1265` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
39. `docs\项目地图.html:1265` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
40. `docs\项目地图.html:1266` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
41. `docs\项目地图.html:1266` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
42. `docs\项目地图.html:1267` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
43. `docs\项目地图.html:1267` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
44. `docs\项目地图.html:1268` — `native-button`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
45. `docs\项目地图.html:1268` — `duplicate-implementation`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
46. `docs\项目地图.html:1432` — `duplicate-implementation`
   - 源码：`const button = element('button', className, label);`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
47. `docs\项目地图.html:1459` — `duplicate-implementation`
   - 源码：`const button = selectionButton(module.id, 'module', '', 'module-button');`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
48. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:279` — `native-button`
   - 源码：`return `${pre}<button type="button" class="ref seq-ref" data-seq-ref="${seq}" data-ov-seq="${seq}" data-testid="swarm-seq-ref" title="${esc(tip)}">#${seq}</butt`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
49. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:279` — `duplicate-implementation`
   - 源码：`return `${pre}<button type="button" class="ref seq-ref" data-seq-ref="${seq}" data-ov-seq="${seq}" data-testid="swarm-seq-ref" title="${esc(tip)}">#${seq}</butt`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
50. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:281` — `native-button`
   - 源码：`.replace(/<code>(<button\b[^>]*\bseq-ref\b[^>]*>#[0-9]+<\/button>)<\/code>/g, '<code class="seq-ref-only">$1</code>');`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
51. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:281` — `duplicate-implementation`
   - 源码：`.replace(/<code>(<button\b[^>]*\bseq-ref\b[^>]*>#[0-9]+<\/button>)<\/code>/g, '<code class="seq-ref-only">$1</code>');`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
52. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:965` — `native-button`
   - 源码：`return `<button type="button" class="chip ${hidden ? 'dim' : ''} ${m.killed ? 'killed' : ''}" data-agent="${esc(m.name)}" data-testid="swarm-member-chip" ` +`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
53. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:965` — `duplicate-implementation`
   - 源码：`return `<button type="button" class="chip ${hidden ? 'dim' : ''} ${m.killed ? 'killed' : ''}" data-agent="${esc(m.name)}" data-testid="swarm-member-chip" ` +`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
54. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1028` — `native-button`
   - 源码：`return `<button type="button" role="tab" class="channel-tab ${sel ? 'on' : ''} ${extra}" data-channel="${esc(value)}" ` +`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
55. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1028` — `duplicate-implementation`
   - 源码：`return `<button type="button" role="tab" class="channel-tab ${sel ? 'on' : ''} ${extra}" data-channel="${esc(value)}" ` +`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
56. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1058` — `native-button`
   - 源码：`return `<button type="button" class="msg-channel" data-channel="${esc(ch)}" data-testid="swarm-message-channel" ` +`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
57. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1058` — `duplicate-implementation`
   - 源码：`return `<button type="button" class="msg-channel" data-channel="${esc(ch)}" data-testid="swarm-message-channel" ` +`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
58. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1154` — `native-button`
   - 源码：`<button type="button" class="msg-more hidden" data-testid="swarm-message-more" aria-expanded="${open}">${open ? 'Show less' : 'Show more'}</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
59. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1154` — `duplicate-implementation`
   - 源码：`<button type="button" class="msg-more hidden" data-testid="swarm-message-more" aria-expanded="${open}">${open ? 'Show less' : 'Show more'}</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
60. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1187` — `native-button`
   - 源码：`return `<div class="feed-earlier"><button type="button" class="ghost-btn" data-load-earlier data-testid="swarm-load-earlier"${opts.loading ? ' disabled' : ''}>``
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
61. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1187` — `duplicate-implementation`
   - 源码：`return `<div class="feed-earlier"><button type="button" class="ghost-btn" data-load-earlier data-testid="swarm-load-earlier"${opts.loading ? ' disabled' : ''}>``
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
62. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1357` — `native-button`
   - 源码：`<button type="button" class="ghost-btn" data-load-earlier data-testid="swarm-load-earlier">Retry loading earlier posts</button></div>` :`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
63. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1357` — `duplicate-implementation`
   - 源码：`<button type="button" class="ghost-btn" data-load-earlier data-testid="swarm-load-earlier">Retry loading earlier posts</button></div>` :`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
64. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1362` — `native-button`
   - 源码：`<button type="button" class="ghost-btn" data-clear-filters data-testid="swarm-clear-filters">Clear filters</button></div>` :`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
65. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1362` — `duplicate-implementation`
   - 源码：`<button type="button" class="ghost-btn" data-clear-filters data-testid="swarm-clear-filters">Clear filters</button></div>` :`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
66. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2953` — `native-button`
   - 源码：`(canOpen && it.conversation_id ? `<button type="button" class="ghost-btn sm" data-open="${esc(it.conversation_id)}">Open</button>` : '') +`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
67. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2953` — `duplicate-implementation`
   - 源码：`(canOpen && it.conversation_id ? `<button type="button" class="ghost-btn sm" data-open="${esc(it.conversation_id)}">Open</button>` : '') +`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
68. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2970` — `native-button`
   - 源码：`const ackHtml = ack ? `Last change: “${esc(ack.text)}”${ack.through_seq ? ` <button type="button" class="ref" data-ov-seq="${ack.through_seq}">#${ack.through_se`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
69. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2970` — `duplicate-implementation`
   - 源码：`const ackHtml = ack ? `Last change: “${esc(ack.text)}”${ack.through_seq ? ` <button type="button" class="ref" data-ov-seq="${ack.through_seq}">#${ack.through_se`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
70. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:235` — `native-button`
   - 源码：`${more>0 ? `<button class="o2-more" data-o2="runAll">${ui('more').replace('{n}', more)}</button>` : ''}`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
71. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:235` — `duplicate-implementation`
   - 源码：`${more>0 ? `<button class="o2-more" data-o2="runAll">${ui('more').replace('{n}', more)}</button>` : ''}`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
72. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:269` — `native-button`
   - 源码：`}).join('')}</ul>${more>0?`<button class="o2-more" data-o2="doneAll">${ui('more').replace('{n}', more)}</button>`:''}``
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
73. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:269` — `duplicate-implementation`
   - 源码：`}).join('')}</ul>${more>0?`<button class="o2-more" data-o2="doneAll">${ui('more').replace('{n}', more)}</button>`:''}``
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
74. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:278` — `native-button`
   - 源码：`<button type="button" class="o2-progh" data-o2="doneOpen" aria-expanded="${open}">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
75. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:278` — `duplicate-implementation`
   - 源码：`<button type="button" class="o2-progh" data-o2="doneOpen" aria-expanded="${open}">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
76. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:297` — `native-button`
   - 源码：`<div class="o2-rh"><span class="o2-glbl">${ui('progress')}</span><span class="o2-rwhen">${esc(f.when)}</span><button class="o2-btn o2-rcmp" aria-pressed="${!!st`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
77. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:297` — `duplicate-implementation`
   - 源码：`<div class="o2-rh"><span class="o2-glbl">${ui('progress')}</span><span class="o2-rwhen">${esc(f.when)}</span><button class="o2-btn o2-rcmp" aria-pressed="${!!st`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
78. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:298` — `native-button`
   - 源码：`<div class="o2-rstage"><img class="o2-rnow" src="${esc(F[F.length-1].src)}" alt=""><img class="o2-rimg" src="${esc(f.src)}" alt="${esc(f.cap)}"><i class="o2-rli`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
79. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:298` — `duplicate-implementation`
   - 源码：`<div class="o2-rstage"><img class="o2-rnow" src="${esc(F[F.length-1].src)}" alt=""><img class="o2-rimg" src="${esc(f.src)}" alt="${esc(f.cap)}"><i class="o2-rli`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
80. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:392` — `native-button`
   - 源码：`return `<button type="button" class="o2-ask ${a.wait==='issue'?'issue':''}" ${a.post ? `data-ov-seq="${a.post}"` : `data-open-member="${esc(a.from)}"`}><span cl`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
81. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:392` — `duplicate-implementation`
   - 源码：`return `<button type="button" class="o2-ask ${a.wait==='issue'?'issue':''}" ${a.post ? `data-ov-seq="${a.post}"` : `data-open-member="${esc(a.from)}"`}><span cl`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
82. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:399` — `native-button`
   - 源码：`${r.ws.length ? `<button class="o2-thh" data-o2t="${esc(id)}" aria-expanded="${open}">${head}<span class="o2-chev" aria-hidden="true"></span></button>` : `<div `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
83. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:399` — `duplicate-implementation`
   - 源码：`${r.ws.length ? `<button class="o2-thh" data-o2t="${esc(id)}" aria-expanded="${open}">${head}<span class="o2-chev" aria-hidden="true"></span></button>` : `<div `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
84. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:423` — `native-button`
   - 源码：`<div class="o2-sttop"><span class="o2-stdot" aria-hidden="true"></span><b>Swarm stalled — no agents working</b><button type="button" class="o2-sttag" data-ov-se`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
85. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:423` — `duplicate-implementation`
   - 源码：`<div class="o2-sttop"><span class="o2-stdot" aria-hidden="true"></span><b>Swarm stalled — no agents working</b><button type="button" class="o2-sttag" data-ov-se`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
86. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:474` — `native-input-text`
   - 源码：`<label class="o2-msearch">${searchIcon}<input type="search" class="o2-msin" placeholder="Search members" aria-label="Search members" autocomplete="off" value="$`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
87. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:554` — `native-button`
   - 源码：`<button type="button" class="o2-mret" data-o2="mRetired" aria-expanded="${retOpen}">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
88. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:554` — `duplicate-implementation`
   - 源码：`<button type="button" class="o2-mret" data-o2="mRetired" aria-expanded="${retOpen}">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
89. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:632` — `native-button`
   - 源码：`const allTile = `<button class="o2-m all ${who?'':'on'}" aria-pressed="${!who}" title="All workers" data-o2who=""><span class="o2-tile sm all bees">${swarmArt}<`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
90. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:632` — `duplicate-implementation`
   - 源码：`const allTile = `<button class="o2-m all ${who?'':'on'}" aria-pressed="${!who}" title="All workers" data-o2who=""><span class="o2-tile sm all bees">${swarmArt}<`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
91. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:636` — `native-button`
   - 源码：`${crew.length ? `<div class="o2-crew" role="group" aria-label="Filter by worker">${allTile}${shown.map(([n,x])=>`<button class="o2-m ${sc.finished?'':x.status} `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
92. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:636` — `duplicate-implementation`
   - 源码：`${crew.length ? `<div class="o2-crew" role="group" aria-label="Filter by worker">${allTile}${shown.map(([n,x])=>`<button class="o2-m ${sc.finished?'':x.status} `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
93. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:636` — `duplicate-implementation`
   - 源码：`${crew.length ? `<div class="o2-crew" role="group" aria-label="Filter by worker">${allTile}${shown.map(([n,x])=>`<button class="o2-m ${sc.finished?'':x.status} `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
94. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:643` — `native-button`
   - 源码：`${list.length ? `<div class="o2-cards">${vis.map(card).join('')}</div>${more>0?`<button class="o2-more" data-o2="${k}">${ui('more').replace('{n}',more)}</button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
95. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:643` — `duplicate-implementation`
   - 源码：`${list.length ? `<div class="o2-cards">${vis.map(card).join('')}</div>${more>0?`<button class="o2-more" data-o2="${k}">${ui('more').replace('{n}',more)}</button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
96. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:702` — `native-button`
   - 源码：`lb.innerHTML = `<div class="o2-tvh"><b>${ui('progress')}</b><span class="o2-tvpos"></span><span class="o2-tvwhen"></span><button class="o2-tvx" type="button" ar`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
97. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:702` — `duplicate-implementation`
   - 源码：`lb.innerHTML = `<div class="o2-tvh"><b>${ui('progress')}</b><span class="o2-tvpos"></span><span class="o2-tvwhen"></span><button class="o2-tvx" type="button" ar`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
98. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:703` — `native-button`
   - 源码：`<div class="o2-tvstage"><div class="o2-tvscroll"><img class="o2-tvimg" alt=""></div><button class="o2-tvnav prev" type="button" aria-label="Previous">\u2039</bu`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
99. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:703` — `duplicate-implementation`
   - 源码：`<div class="o2-tvstage"><div class="o2-tvscroll"><img class="o2-tvimg" alt=""></div><button class="o2-tvnav prev" type="button" aria-label="Previous">\u2039</bu`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
100. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:703` — `duplicate-implementation`
   - 源码：`<div class="o2-tvstage"><div class="o2-tvscroll"><img class="o2-tvimg" alt=""></div><button class="o2-tvnav prev" type="button" aria-label="Previous">\u2039</bu`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
101. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:705` — `native-button`
   - 源码：`<div class="o2-tvstrip" role="listbox" aria-label="Frames">${F.map((f, k) => `<button class="o2-tvth" type="button" role="option" data-k="${k}" aria-label="${es`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
102. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:705` — `duplicate-implementation`
   - 源码：`<div class="o2-tvstrip" role="listbox" aria-label="Frames">${F.map((f, k) => `<button class="o2-tvth" type="button" role="option" data-k="${k}" aria-label="${es`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
103. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1340` — `native-button`
   - 源码：``<button type="button" class="icon-btn" data-hvx title="Close" aria-label="Close"><svg class="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
104. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1340` — `duplicate-implementation`
   - 源码：``<button type="button" class="icon-btn" data-hvx title="Close" aria-label="Close"><svg class="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
105. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1342` — `native-button`
   - 源码：`return `<li><button type="button" class="hv-row" data-n="${esc(n)}" title="Open @${esc(n)}"><img src="${beeImg(n)}" alt="" width="44" height="36"><span class="h`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
106. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1342` — `duplicate-implementation`
   - 源码：`return `<li><button type="button" class="hv-row" data-n="${esc(n)}" title="Open @${esc(n)}"><img src="${beeImg(n)}" alt="" width="44" height="36"><span class="h`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
107. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1364` — `native-button`
   - 源码：`el.innerHTML = `<div class="pane embedded"><div class="o2 hv"><div class="hv-bar"><div class="hv-sum" hidden></div><div class="btn-group hv-zoom" role="group" a`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
108. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1364` — `duplicate-implementation`
   - 源码：`el.innerHTML = `<div class="pane embedded"><div class="o2 hv"><div class="hv-bar"><div class="hv-sum" hidden></div><div class="btn-group hv-zoom" role="group" a`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
109. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1364` — `duplicate-implementation`
   - 源码：`el.innerHTML = `<div class="pane embedded"><div class="o2 hv"><div class="hv-bar"><div class="hv-sum" hidden></div><div class="btn-group hv-zoom" role="group" a`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
110. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1364` — `duplicate-implementation`
   - 源码：`el.innerHTML = `<div class="pane embedded"><div class="o2 hv"><div class="hv-bar"><div class="hv-sum" hidden></div><div class="btn-group hv-zoom" role="group" a`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
111. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:46` — `native-button`
   - 源码：`<button type="button" role="tab" id="tabbtn-overview" aria-controls="tab-overview" aria-selected="false" tabindex="-1" data-tab="overview" class="tab hidden" da`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
112. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:46` — `duplicate-implementation`
   - 源码：`<button type="button" role="tab" id="tabbtn-overview" aria-controls="tab-overview" aria-selected="false" tabindex="-1" data-tab="overview" class="tab hidden" da`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
113. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:47` — `native-button`
   - 源码：`<button type="button" role="tab" id="tabbtn-feed" aria-controls="tab-feed" aria-selected="true" data-tab="feed" class="tab active" data-testid="swarm-tab-feed">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
114. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:47` — `duplicate-implementation`
   - 源码：`<button type="button" role="tab" id="tabbtn-feed" aria-controls="tab-feed" aria-selected="true" data-tab="feed" class="tab active" data-testid="swarm-tab-feed">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
115. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:48` — `native-button`
   - 源码：`<button type="button" role="tab" id="tabbtn-members" aria-controls="tab-members" aria-selected="false" tabindex="-1" data-tab="members" class="tab" data-testid=`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
116. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:48` — `duplicate-implementation`
   - 源码：`<button type="button" role="tab" id="tabbtn-members" aria-controls="tab-members" aria-selected="false" tabindex="-1" data-tab="members" class="tab" data-testid=`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
117. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:49` — `native-button`
   - 源码：`<button type="button" role="tab" id="tabbtn-graph" aria-controls="tab-graph" aria-selected="false" tabindex="-1" data-tab="graph" class="tab hidden" data-testid`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
118. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:49` — `duplicate-implementation`
   - 源码：`<button type="button" role="tab" id="tabbtn-graph" aria-controls="tab-graph" aria-selected="false" tabindex="-1" data-tab="graph" class="tab hidden" data-testid`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
119. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:50` — `native-button`
   - 源码：`<button type="button" role="tab" id="tabbtn-raw" aria-controls="tab-raw" aria-selected="false" tabindex="-1" data-tab="raw" class="tab hidden" data-testid="swar`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
120. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:50` — `duplicate-implementation`
   - 源码：`<button type="button" role="tab" id="tabbtn-raw" aria-controls="tab-raw" aria-selected="false" tabindex="-1" data-tab="raw" class="tab hidden" data-testid="swar`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
121. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:65` — `native-button`
   - 源码：`<button id="ov-mode" type="button" class="ghost-btn sm" aria-pressed="false" data-testid="swarm-overview-mode">Narrator’s page</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
122. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:65` — `duplicate-implementation`
   - 源码：`<button id="ov-mode" type="button" class="ghost-btn sm" aria-pressed="false" data-testid="swarm-overview-mode">Narrator’s page</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
123. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:73` — `native-button`
   - 源码：`<button id="ov-open-coord" type="button" class="link-btn" data-testid="swarm-overview-open-coordinator">Open coordinator chat</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
124. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:73` — `duplicate-implementation`
   - 源码：`<button id="ov-open-coord" type="button" class="link-btn" data-testid="swarm-overview-open-coordinator">Open coordinator chat</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
125. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:85` — `native-input-text`
   - 源码：`<input id="f-search" type="search" placeholder="Search" aria-label="Search posts" autocomplete="off" data-testid="swarm-search">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
126. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:87` — `native-button`
   - 源码：`<button id="f-toggle" type="button" class="icon-btn filter-toggle" aria-expanded="false" aria-controls="filters" title="Filters" aria-label="Filters" data-testi`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
127. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:87` — `duplicate-implementation`
   - 源码：`<button id="f-toggle" type="button" class="icon-btn filter-toggle" aria-expanded="false" aria-controls="filters" title="Filters" aria-label="Filters" data-testi`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
128. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:108` — `native-button`
   - 源码：`<button id="jump-latest" type="button" class="jump hidden" data-testid="swarm-jump-latest">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
129. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:108` — `duplicate-implementation`
   - 源码：`<button id="jump-latest" type="button" class="jump hidden" data-testid="swarm-jump-latest">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
130. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:123` — `native-button`
   - 源码：`<button id="replay-start" type="button" class="icon-btn" title="Jump to start" aria-label="Jump to start">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
131. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:123` — `duplicate-implementation`
   - 源码：`<button id="replay-start" type="button" class="icon-btn" title="Jump to start" aria-label="Jump to start">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
132. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:126` — `native-button`
   - 源码：`<button id="replay-back" type="button" class="icon-btn" title="Previous post (←)" aria-label="Previous post">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
133. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:126` — `duplicate-implementation`
   - 源码：`<button id="replay-back" type="button" class="icon-btn" title="Previous post (←)" aria-label="Previous post">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
134. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:129` — `native-button`
   - 源码：`<button id="replay-play" type="button" class="icon-btn play" title="Play / pause replay (space)" aria-label="Play replay" data-testid="swarm-replay-play"></butt`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
135. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:129` — `duplicate-implementation`
   - 源码：`<button id="replay-play" type="button" class="icon-btn play" title="Play / pause replay (space)" aria-label="Play replay" data-testid="swarm-replay-play"></butt`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
136. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:130` — `native-button`
   - 源码：`<button id="replay-fwd" type="button" class="icon-btn" title="Next post (→)" aria-label="Next post">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
137. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:130` — `duplicate-implementation`
   - 源码：`<button id="replay-fwd" type="button" class="icon-btn" title="Next post (→)" aria-label="Next post">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
138. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:135` — `native-button`
   - 源码：`<button id="replay-live" type="button" class="pill-btn on" title="Show everything and follow live" aria-pressed="true"><span class="live-dot" aria-hidden="true"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
139. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:135` — `duplicate-implementation`
   - 源码：`<button id="replay-live" type="button" class="pill-btn on" title="Show everything and follow live" aria-pressed="true"><span class="live-dot" aria-hidden="true"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
140. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:141` — `native-button`
   - 源码：`<button type="button" id="gview-hive" data-gview="hive" class="gview-btn on" aria-pressed="true" title="Threads as cells, with each worker where it works">Hive<`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
141. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:141` — `duplicate-implementation`
   - 源码：`<button type="button" id="gview-hive" data-gview="hive" class="gview-btn on" aria-pressed="true" title="Threads as cells, with each worker where it works">Hive<`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
142. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:142` — `native-button`
   - 源码：`<button type="button" id="gview-mentions" data-gview="mentions" class="gview-btn" aria-pressed="false" title="Who @mentions whom">Mentions</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
143. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:142` — `duplicate-implementation`
   - 源码：`<button type="button" id="gview-mentions" data-gview="mentions" class="gview-btn" aria-pressed="false" title="Who @mentions whom">Mentions</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
144. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:161` — `native-button`
   - 源码：`<button id="graph-export-gif" type="button" class="ghost-btn sm export-gif-btn" title="Export graph replay as an animated GIF" data-testid="swarm-graph-export-g`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
145. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:161` — `duplicate-implementation`
   - 源码：`<button id="graph-export-gif" type="button" class="ghost-btn sm export-gif-btn" title="Export graph replay as an animated GIF" data-testid="swarm-graph-export-g`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
146. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:181` — `native-button`
   - 源码：`<button type="button" data-raw="members" class="raw-btn on" aria-pressed="true">members.json</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
147. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:181` — `duplicate-implementation`
   - 源码：`<button type="button" data-raw="members" class="raw-btn on" aria-pressed="true">members.json</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
148. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:182` — `native-button`
   - 源码：`<button type="button" data-raw="board" class="raw-btn" aria-pressed="false">board.jsonl</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
149. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:182` — `duplicate-implementation`
   - 源码：`<button type="button" data-raw="board" class="raw-btn" aria-pressed="false">board.jsonl</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
150. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:183` — `native-button`
   - 源码：`<button type="button" id="raw-btn-view" data-raw="view" class="raw-btn hidden" aria-pressed="false">view.json</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
151. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:183` — `duplicate-implementation`
   - 源码：`<button type="button" id="raw-btn-view" data-raw="view" class="raw-btn hidden" aria-pressed="false">view.json</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
152. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:186` — `native-button`
   - 源码：`<button id="raw-copy" type="button" class="ghost-btn" title="Copy to clipboard" data-testid="swarm-raw-copy">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
153. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:186` — `duplicate-implementation`
   - 源码：`<button id="raw-copy" type="button" class="ghost-btn" title="Copy to clipboard" data-testid="swarm-raw-copy">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
154. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:221` — `native-button`
   - 源码：`<button id="gif-modal-close" type="button" class="icon-btn" aria-label="Close preview" title="Close" data-testid="swarm-gif-modal-close">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
155. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:221` — `duplicate-implementation`
   - 源码：`<button id="gif-modal-close" type="button" class="icon-btn" aria-label="Close preview" title="Close" data-testid="swarm-gif-modal-close">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
156. `src\lan-mobile\src\App.vue:153` — `native-button`
   - 源码：`<button v-if="selectedProject && connection !== 'unpaired'" type="button" class="mobile-back" :disabled="actionBusy" :aria-label="selectedSession || newSessionD`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
157. `src\lan-mobile\src\App.vue:153` — `duplicate-implementation`
   - 源码：`<button v-if="selectedProject && connection !== 'unpaired'" type="button" class="mobile-back" :disabled="actionBusy" :aria-label="selectedSession || newSessionD`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
158. `src\lan-mobile\src\App.vue:157` — `native-button`
   - 源码：`<div v-if="error" class="mobile-banner scroll-area is-error" role="alert"><p>{{ error }}</p><button v-if="connection !== 'unpaired' && connection !== 'blocked'"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
159. `src\lan-mobile\src\App.vue:157` — `duplicate-implementation`
   - 源码：`<div v-if="error" class="mobile-banner scroll-area is-error" role="alert"><p>{{ error }}</p><button v-if="connection !== 'unpaired' && connection !== 'blocked'"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
160. `src\lan-mobile\src\App.vue:161` — `native-button`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button" @click="retryWrite">重试原请求</button><button type="button" class="control-button" @click="`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
161. `src\lan-mobile\src\App.vue:161` — `duplicate-implementation`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button" @click="retryWrite">重试原请求</button><button type="button" class="control-button" @click="`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
162. `src\lan-mobile\src\App.vue:161` — `duplicate-implementation`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button" @click="retryWrite">重试原请求</button><button type="button" class="control-button" @click="`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
163. `src\lan-mobile\src\App.vue:162` — `native-button`
   - 源码：`<details><summary class="mobile-link-button">我已核对电脑上的实际结果</summary><p>解除保护不会重新发送上一条操作。</p><button type="button" class="control-button" @click="acknowledgeUnknow`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
164. `src\lan-mobile\src\App.vue:162` — `duplicate-implementation`
   - 源码：`<details><summary class="mobile-link-button">我已核对电脑上的实际结果</summary><p>解除保护不会重新发送上一条操作。</p><button type="button" class="control-button" @click="acknowledgeUnknow`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
165. `src\lan-mobile\src\App.vue:177` — `native-button`
   - 源码：`<main v-else-if="connection === 'blocked'" class="mobile-page scroll-area"><h2>需要更新连接页面</h2><p class="mobile-muted">请刷新手机页面；若桌面版本不匹配，请先更新桌面应用。</p><button type="`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
166. `src\lan-mobile\src\App.vue:177` — `duplicate-implementation`
   - 源码：`<main v-else-if="connection === 'blocked'" class="mobile-page scroll-area"><h2>需要更新连接页面</h2><p class="mobile-muted">请刷新手机页面；若桌面版本不匹配，请先更新桌面应用。</p><button type="`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
167. `src\lan-mobile\src\App.vue:185` — `native-button`
   - 源码：`<button type="button" class="control-button-primary mobile-active-banner-btn" :disabled="actionBusy" @click="jumpToActiveProject(runningProject)">进入</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
168. `src\lan-mobile\src\App.vue:185` — `duplicate-implementation`
   - 源码：`<button type="button" class="control-button-primary mobile-active-banner-btn" :disabled="actionBusy" @click="jumpToActiveProject(runningProject)">进入</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
169. `src\lan-mobile\src\App.vue:189` — `native-button`
   - 源码：`<button v-for="project in projects" :key="project.id" type="button" class="mobile-list-row" :disabled="actionBusy" @click="chooseProject(project)">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
170. `src\lan-mobile\src\App.vue:189` — `duplicate-implementation`
   - 源码：`<button v-for="project in projects" :key="project.id" type="button" class="mobile-list-row" :disabled="actionBusy" @click="chooseProject(project)">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
171. `src\lan-mobile\src\App.vue:203` — `native-button`
   - 源码：`<button type="button" class="control-button" :disabled="actionBusy" @click="recover">刷新项目</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
172. `src\lan-mobile\src\App.vue:203` — `duplicate-implementation`
   - 源码：`<button type="button" class="control-button" :disabled="actionBusy" @click="recover">刷新项目</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
173. `src\lan-mobile\src\App.vue:206` — `native-button`
   - 源码：`<div class="mobile-list-heading"><p class="mobile-section-intro">选择会话，或开始新的对话</p><button type="button" class="mobile-link-button" :disabled="loadingSessions || `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
174. `src\lan-mobile\src\App.vue:206` — `duplicate-implementation`
   - 源码：`<div class="mobile-list-heading"><p class="mobile-section-intro">选择会话，或开始新的对话</p><button type="button" class="mobile-link-button" :disabled="loadingSessions || `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
175. `src\lan-mobile\src\App.vue:207` — `native-button`
   - 源码：`<button type="button" class="control-button-primary mb-4 w-full" :disabled="!canCreateSession" @click="startNewSession">新建会话</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
176. `src\lan-mobile\src\App.vue:207` — `duplicate-implementation`
   - 源码：`<button type="button" class="control-button-primary mb-4 w-full" :disabled="!canCreateSession" @click="startNewSession">新建会话</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
177. `src\lan-mobile\src\App.vue:208` — `native-button`
   - 源码：`<button v-for="session in sessions" :key="session.sessionId" type="button" class="mobile-list-row" :disabled="actionBusy" @click="chooseSession(session)">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
178. `src\lan-mobile\src\App.vue:208` — `duplicate-implementation`
   - 源码：`<button v-for="session in sessions" :key="session.sessionId" type="button" class="mobile-list-row" :disabled="actionBusy" @click="chooseSession(session)">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
179. `src\lan-mobile\src\App.vue:222` — `native-button`
   - 源码：`<button v-if="remainingSessions > 0 && sessionLimit < MAX_SESSION_WINDOW" type="button" class="control-button" :disabled="loadingSessions" @click="loadSessions(`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
180. `src\lan-mobile\src\App.vue:222` — `duplicate-implementation`
   - 源码：`<button v-if="remainingSessions > 0 && sessionLimit < MAX_SESSION_WINDOW" type="button" class="control-button" :disabled="loadingSessions" @click="loadSessions(`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
181. `src\lan-mobile\src\App.vue:233` — `native-button`
   - 源码：`<div class="mobile-command-heading"><span>命令</span><button type="button" class="mobile-link-button" :disabled="commandsLoading || connection !== 'connected'" @c`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
182. `src\lan-mobile\src\App.vue:233` — `duplicate-implementation`
   - 源码：`<div class="mobile-command-heading"><span>命令</span><button type="button" class="mobile-link-button" :disabled="commandsLoading || connection !== 'connected'" @c`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
183. `src\lan-mobile\src\App.vue:239` — `native-button`
   - 源码：`<button v-for="(entry, index) in commandSuggestions" :id="`mobile-command-${index}`" :key="`${entry.kind}:${entry.name}`" type="button" role="option" :aria-sele`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
184. `src\lan-mobile\src\App.vue:239` — `duplicate-implementation`
   - 源码：`<button v-for="(entry, index) in commandSuggestions" :id="`mobile-command-${index}`" :key="`${entry.kind}:${entry.name}`" type="button" role="option" :aria-sele`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
185. `src\lan-mobile\src\App.vue:255` — `native-button`
   - 源码：`<button v-if="isRunning" type="button" class="control-button mobile-composer-stop" :disabled="actionBusy || pendingWrite !== null || sync !== 'synced'" @click="`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
186. `src\lan-mobile\src\App.vue:255` — `duplicate-implementation`
   - 源码：`<button v-if="isRunning" type="button" class="control-button mobile-composer-stop" :disabled="actionBusy || pendingWrite !== null || sync !== 'synced'" @click="`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
187. `src\lan-mobile\src\App.vue:256` — `native-button`
   - 源码：`<button type="submit" class="control-button-primary mobile-composer-send" :disabled="!canSend">{{ actionBusy ? '提交中…' : '发送' }}</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
188. `src\lan-mobile\src\App.vue:256` — `duplicate-implementation`
   - 源码：`<button type="submit" class="control-button-primary mobile-composer-send" :disabled="!canSend">{{ actionBusy ? '提交中…' : '发送' }}</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
189. `src\lan-mobile\src\components\MobileInteractionPanel.vue:32` — `native-button`
   - 源码：`<button v-for="option in options" :key="option.raw" type="button" class="mobile-option" :disabled="disabled" @click="respond({ kind: 'value', value: option.raw `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
190. `src\lan-mobile\src\components\MobileInteractionPanel.vue:32` — `duplicate-implementation`
   - 源码：`<button v-for="option in options" :key="option.raw" type="button" class="mobile-option" :disabled="disabled" @click="respond({ kind: 'value', value: option.raw `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
191. `src\lan-mobile\src\components\MobileInteractionPanel.vue:38` — `native-button`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button-primary" :disabled="disabled || !dialog.message?.trim()" @click="respond({ kind: 'confir`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
192. `src\lan-mobile\src\components\MobileInteractionPanel.vue:38` — `duplicate-implementation`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button-primary" :disabled="disabled || !dialog.message?.trim()" @click="respond({ kind: 'confir`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
193. `src\lan-mobile\src\components\MobileInteractionPanel.vue:38` — `duplicate-implementation`
   - 源码：`<div class="mobile-actions"><button type="button" class="control-button-primary" :disabled="disabled || !dialog.message?.trim()" @click="respond({ kind: 'confir`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
194. `src\lan-mobile\src\components\MobileInteractionPanel.vue:43` — `native-button`
   - 源码：`<button v-if="toggleable" type="button" class="mobile-option" :aria-pressed="selected.has(String(index + 1))" :disabled="disabled" @click="draft = toggleSelecti`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
195. `src\lan-mobile\src\components\MobileInteractionPanel.vue:43` — `duplicate-implementation`
   - 源码：`<button v-if="toggleable" type="button" class="mobile-option" :aria-pressed="selected.has(String(index + 1))" :disabled="disabled" @click="draft = toggleSelecti`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
196. `src\lan-mobile\src\components\MobileInteractionPanel.vue:51` — `native-button`
   - 源码：`<button type="submit" class="control-button-primary" :disabled="disabled || !draft.trim()">发送回答</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
197. `src\lan-mobile\src\components\MobileInteractionPanel.vue:51` — `duplicate-implementation`
   - 源码：`<button type="submit" class="control-button-primary" :disabled="disabled || !draft.trim()">发送回答</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
198. `src\lan-mobile\src\components\MobileInteractionPanel.vue:55` — `native-button`
   - 源码：`<button type="button" class="mobile-link-button" :disabled="disabled" @click="respond({ kind: 'cancelled' })">取消本次回应</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
199. `src\lan-mobile\src\components\MobileInteractionPanel.vue:55` — `duplicate-implementation`
   - 源码：`<button type="button" class="mobile-link-button" :disabled="disabled" @click="respond({ kind: 'cancelled' })">取消本次回应</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
200. `src\lan-mobile\src\components\MobileMessageList.vue:74` — `native-button`
   - 源码：`<button type="button" class="control-button" :disabled="history.loading || syncing" @click="emit('earlier')">{{ history.loading ? '正在读取历史…' : '加载更早的对话' }}</butt`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
201. `src\lan-mobile\src\components\MobileMessageList.vue:74` — `duplicate-implementation`
   - 源码：`<button type="button" class="control-button" :disabled="history.loading || syncing" @click="emit('earlier')">{{ history.loading ? '正在读取历史…' : '加载更早的对话' }}</butt`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
202. `src\lan-mobile\src\components\MobileMessageList.vue:110` — `native-button`
   - 源码：`<button type="button" class="mobile-link-button" :aria-expanded="openTurns.has(turn.historyId)" @click="toggle(turn.historyId)">{{ openTurns.has(turn.historyId)`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
203. `src\lan-mobile\src\components\MobileMessageList.vue:110` — `duplicate-implementation`
   - 源码：`<button type="button" class="mobile-link-button" :aria-expanded="openTurns.has(turn.historyId)" @click="toggle(turn.historyId)">{{ openTurns.has(turn.historyId)`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
204. `src\lan-mobile\src\components\MobileMessageList.vue:113` — `native-button`
   - 源码：`<p v-if="history.turns[turn.historyId]?.error" role="alert" class="mobile-error">{{ history.turns[turn.historyId]?.error }}<button type="button" class="mobile-l`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
205. `src\lan-mobile\src\components\MobileMessageList.vue:113` — `duplicate-implementation`
   - 源码：`<p v-if="history.turns[turn.historyId]?.error" role="alert" class="mobile-error">{{ history.turns[turn.historyId]?.error }}<button type="button" class="mobile-l`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
206. `src\lan-mobile\src\components\MobileMessageList.vue:115` — `native-button`
   - 源码：`<button v-if="history.turns[turn.historyId]?.next" type="button" class="control-button" :disabled="history.turns[turn.historyId]?.loading" @click="emit('turn', `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
207. `src\lan-mobile\src\components\MobileMessageList.vue:115` — `duplicate-implementation`
   - 源码：`<button v-if="history.turns[turn.historyId]?.next" type="button" class="control-button" :disabled="history.turns[turn.historyId]?.loading" @click="emit('turn', `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
208. `src\lan-mobile\src\components\MobileMessageList.vue:117` — `native-button`
   - 源码：`<button type="button" class="mobile-link-button" :disabled="history.turns[turn.historyId]?.loading" @click="emit('chunk', turn.historyId, chunk)">继续读取{{ chunkLa`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
209. `src\lan-mobile\src\components\MobileMessageList.vue:117` — `duplicate-implementation`
   - 源码：`<button type="button" class="mobile-link-button" :disabled="history.turns[turn.historyId]?.loading" @click="emit('chunk', turn.historyId, chunk)">继续读取{{ chunkLa`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
210. `src\lan-mobile\src\components\MobileMessageList.vue:125` — `native-button`
   - 源码：`<button v-if="!follow" type="button" class="mobile-follow control-button" @click="follow = true; scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'aut`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
211. `src\lan-mobile\src\components\MobileMessageList.vue:125` — `duplicate-implementation`
   - 源码：`<button v-if="!follow" type="button" class="mobile-follow control-button" @click="follow = true; scroller?.scrollTo({ top: scroller.scrollHeight, behavior: 'aut`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
212. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:276` — `native-button`
   - 源码：`<button v-for="item in document.annotations" :key="`select-${item.id}`" type="button" class="absolute w-7 h-7 rounded-full bg-transparent text-transparent focus`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
213. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:276` — `duplicate-implementation`
   - 源码：`<button v-for="item in document.annotations" :key="`select-${item.id}`" type="button" class="absolute w-7 h-7 rounded-full bg-transparent text-transparent focus`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
214. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:329` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
215. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:329` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
216. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:348` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
217. `src\renderer\src\browser\components\BrowserAnnotationPanel.vue:348` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
218. `src\renderer\src\browser\components\BrowserToolbar.vue:116` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
219. `src\renderer\src\editor\file-markdown.ts:35` — `native-button`
   - 源码：`return `<button type="button" class="markdown-link" data-link-kind="${classifyLinkKind(target)}" data-link-target="${escapeHtml(target)}" title="${escapeHtml(ta`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
220. `src\renderer\src\editor\file-markdown.ts:35` — `duplicate-implementation`
   - 源码：`return `<button type="button" class="markdown-link" data-link-kind="${classifyLinkKind(target)}" data-link-target="${escapeHtml(target)}" title="${escapeHtml(ta`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
221. `src\renderer\src\editor\file-rich-markdown-nodes.ts:175` — `duplicate-implementation`
   - 源码：`const button = document.createElement('button')`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
222. `src\renderer\src\editor\components\FileDocumentOutline.vue:99` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
223. `src\renderer\src\editor\components\FileDocumentOutline.vue:99` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
224. `src\renderer\src\editor\components\FileDocumentOutline.vue:129` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
225. `src\renderer\src\editor\components\FileDocumentOutline.vue:129` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
226. `src\renderer\src\editor\components\FileDocumentOutline.vue:148` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
227. `src\renderer\src\editor\components\FileDocumentOutline.vue:148` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
228. `src\renderer\src\editor\components\FileDocumentPreview.vue:569` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
229. `src\renderer\src\editor\components\FileDocumentPreview.vue:569` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
230. `src\renderer\src\editor\components\FileDocumentPreview.vue:595` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
231. `src\renderer\src\editor\components\FileDocumentPreview.vue:595` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
232. `src\renderer\src\editor\components\FileDocumentPreview.vue:606` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
233. `src\renderer\src\editor\components\FileDocumentPreview.vue:618` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
234. `src\renderer\src\editor\components\FileDocumentPreview.vue:618` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
235. `src\renderer\src\editor\components\FileDocumentPreview.vue:631` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
236. `src\renderer\src\editor\components\FileDocumentPreview.vue:631` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
237. `src\renderer\src\editor\components\FileDocumentPreview.vue:642` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
238. `src\renderer\src\editor\components\FileDocumentPreview.vue:642` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
239. `src\renderer\src\editor\components\FileDocumentPreview.vue:653` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
240. `src\renderer\src\editor\components\FileDocumentPreview.vue:653` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
241. `src\renderer\src\editor\components\FileDocumentPreview.vue:663` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
242. `src\renderer\src\editor\components\FileDocumentPreview.vue:663` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
243. `src\renderer\src\editor\components\FileEditorView.vue:190` — `native-button`
   - 源码：`<button type="button" class="file-editor-path" :title="`${record?.path ?? ''}（点击复制路径）`" @click="copyPath">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
244. `src\renderer\src\editor\components\FileEditorView.vue:190` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-editor-path" :title="`${record?.path ?? ''}（点击复制路径）`" @click="copyPath">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
245. `src\renderer\src\editor\components\FileEditorView.vue:212` — `native-button`
   - 源码：`<button type="button" role="radio" class="file-editor-mode-item" :class="{ 'is-active': mode === 'code' }" :aria-checked="mode === 'code'" :tabindex="mode === '`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
246. `src\renderer\src\editor\components\FileEditorView.vue:212` — `duplicate-implementation`
   - 源码：`<button type="button" role="radio" class="file-editor-mode-item" :class="{ 'is-active': mode === 'code' }" :aria-checked="mode === 'code'" :tabindex="mode === '`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
247. `src\renderer\src\editor\components\FileEditorView.vue:215` — `native-button`
   - 源码：`<button type="button" role="radio" class="file-editor-mode-item" :class="{ 'is-active': mode === 'preview' }" :aria-checked="mode === 'preview'" :tabindex="mode`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
248. `src\renderer\src\editor\components\FileEditorView.vue:215` — `duplicate-implementation`
   - 源码：`<button type="button" role="radio" class="file-editor-mode-item" :class="{ 'is-active': mode === 'preview' }" :aria-checked="mode === 'preview'" :tabindex="mode`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
249. `src\renderer\src\editor\components\FileEditorView.vue:222` — `native-button`
   - 源码：`<button type="button" class="file-reader-tool" :aria-pressed="editorStore.codeWrap" :disabled="!editable" :title="editable ? '长行自动折行' : '只读大文件不提供自动换行'" @click="`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
250. `src\renderer\src\editor\components\FileEditorView.vue:222` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-reader-tool" :aria-pressed="editorStore.codeWrap" :disabled="!editable" :title="editable ? '长行自动折行' : '只读大文件不提供自动换行'" @click="`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
251. `src\renderer\src\editor\components\FileEditorView.vue:228` — `native-button`
   - 源码：`<div v-if="record?.assetNotice" class="file-editor-notice" role="status"><span>{{ record.assetNotice }}</span><button type="button" aria-label="关闭图片导入提示" @click`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
252. `src\renderer\src\editor\components\FileEditorView.vue:228` — `duplicate-implementation`
   - 源码：`<div v-if="record?.assetNotice" class="file-editor-notice" role="status"><span>{{ record.assetNotice }}</span><button type="button" aria-label="关闭图片导入提示" @click`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
253. `src\renderer\src\editor\components\FileMarkdownImageViewer.vue:61` — `native-button`
   - 源码：`<button type="button" aria-label="关闭图片" @click="emit('close')">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
254. `src\renderer\src\editor\components\FileMarkdownImageViewer.vue:61` — `duplicate-implementation`
   - 源码：`<button type="button" aria-label="关闭图片" @click="emit('close')">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
255. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:43` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-expanded="expanded" aria-label="展开或收起替换" @click="expanded = !expanded">{{ expanded ? '⌄' : '›' }`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
256. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:43` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-expanded="expanded" aria-label="展开或收起替换" @click="expanded = !expanded">{{ expanded ? '⌄' : '›' }`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
257. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:45` — `native-input-text`
   - 源码：`<input ref="input" :value="query.query" class="text-control-inline file-markdown-search-input" aria-label="查找内容" placeholder="查找" autocomplete="off" spellcheck=`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
258. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:48` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-pressed="query.caseSensitive" aria-label="区分大小写" @click="toggleOption('caseSensitive')">Aa</butt`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
259. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:48` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-pressed="query.caseSensitive" aria-label="区分大小写" @click="toggleOption('caseSensitive')">Aa</butt`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
260. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:51` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-pressed="query.wholeWord" aria-label="全词匹配" @click="toggleOption('wholeWord')">ab</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
261. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:51` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" :aria-pressed="query.wholeWord" aria-label="全词匹配" @click="toggleOption('wholeWord')">ab</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
262. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:56` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" :disabled="!status.total" aria-label="上一个匹配" @click="emit('move', -1)">↑</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
263. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:56` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" :disabled="!status.total" aria-label="上一个匹配" @click="emit('move', -1)">↑</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
264. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:59` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" :disabled="!status.total" aria-label="下一个匹配" @click="emit('move', 1)">↓</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
265. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:59` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" :disabled="!status.total" aria-label="下一个匹配" @click="emit('move', 1)">↓</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
266. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:62` — `native-button`
   - 源码：`<button type="button" class="file-markdown-search-button" aria-label="关闭查找" @click="emit('close')">×</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
267. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:62` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-markdown-search-button" aria-label="关闭查找" @click="emit('close')">×</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
268. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:66` — `native-input-text`
   - 源码：`<input v-model="replacement" class="text-control-inline file-markdown-search-input" aria-label="替换内容" placeholder="替换" autocomplete="off" spellcheck="false">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
269. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:67` — `native-button`
   - 源码：`<button type="button" class="file-reader-tool" :disabled="!status.total" @click="emit('replace', replacement, false)">替换</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
270. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:67` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-reader-tool" :disabled="!status.total" @click="emit('replace', replacement, false)">替换</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
271. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:68` — `native-button`
   - 源码：`<button type="button" class="file-reader-tool" :disabled="!status.total || status.truncated" @click="emit('replace', replacement, true)">全部替换</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
272. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:68` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-reader-tool" :disabled="!status.total || status.truncated" @click="emit('replace', replacement, true)">全部替换</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
273. `src\renderer\src\editor\components\FileMarkdownToc.vue:163` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
274. `src\renderer\src\editor\components\FileMarkdownToc.vue:163` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
275. `src\renderer\src\editor\components\FileMarkdownToc.vue:176` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
276. `src\renderer\src\editor\components\FileMarkdownToc.vue:176` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
277. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:50` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
278. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:50` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
279. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:61` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
280. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:61` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
281. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:79` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
282. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:79` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
283. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:91` — `native-button`
   - 源码：`<button type="button" class="project-sidebar-menu-item file-editor-menu-item" :aria-pressed="showFrontmatter" @click="toggleFrontmatter">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
284. `src\renderer\src\editor\components\FileMarkdownToolbar.vue:91` — `duplicate-implementation`
   - 源码：`<button type="button" class="project-sidebar-menu-item file-editor-menu-item" :aria-pressed="showFrontmatter" @click="toggleFrontmatter">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
285. `src\renderer\src\editor\components\FileMarkdownView.vue:351` — `native-button`
   - 源码：`<button type="button" class="file-reader-tool" @click="flushEdit()">重试同步</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
286. `src\renderer\src\editor\components\FileMarkdownView.vue:351` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-reader-tool" @click="flushEdit()">重试同步</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
287. `src\renderer\src\editor\components\FileMarkdownView.vue:366` — `native-button`
   - 源码：`<button v-if="narrow && showToc && toc.length" type="button" class="file-markdown-toc-backdrop" aria-label="关闭目录" @click="closeToc()"></button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
288. `src\renderer\src\editor\components\FileMarkdownView.vue:366` — `duplicate-implementation`
   - 源码：`<button v-if="narrow && showToc && toc.length" type="button" class="file-markdown-toc-backdrop" aria-label="关闭目录" @click="closeToc()"></button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
289. `src\renderer\src\editor\components\FileMarkdownView.vue:410` — `native-button`
   - 源码：`<div v-if="notice" class="file-markdown-notice" :class="{ 'is-error': notice.failed }" role="status"><span>{{ notice.message }}</span><button type="button" aria`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
290. `src\renderer\src\editor\components\FileMarkdownView.vue:410` — `duplicate-implementation`
   - 源码：`<div v-if="notice" class="file-markdown-notice" :class="{ 'is-error': notice.failed }" role="status"><span>{{ notice.message }}</span><button type="button" aria`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
291. `src\renderer\src\editor\components\FileRichMarkdownCodeBlock.vue:54` — `native-button`
   - 源码：`<button type="button" class="file-rich-icon" :aria-label="copyLabel" @mousedown.prevent @click="copy">{{ copyLabel === '已复制' ? '✓' : '⧉' }}</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
292. `src\renderer\src\editor\components\FileRichMarkdownCodeBlock.vue:54` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-rich-icon" :aria-label="copyLabel" @mousedown.prevent @click="copy">{{ copyLabel === '已复制' ? '✓' : '⧉' }}</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
293. `src\renderer\src\editor\components\FileRichMarkdownEditor.vue:326` — `native-button`
   - 源码：`<Teleport to="body"><dialog v-if="mathEdit" ref="mathDialog" class="file-rich-math-dialog" aria-label="修改公式" @cancel.prevent="closeMath"><form class="file-rich-`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
294. `src\renderer\src\editor\components\FileRichMarkdownEditor.vue:326` — `duplicate-implementation`
   - 源码：`<Teleport to="body"><dialog v-if="mathEdit" ref="mathDialog" class="file-rich-math-dialog" aria-label="修改公式" @cancel.prevent="closeMath"><form class="file-rich-`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
295. `src\renderer\src\editor\components\FileRichMarkdownEditor.vue:326` — `duplicate-implementation`
   - 源码：`<Teleport to="body"><dialog v-if="mathEdit" ref="mathDialog" class="file-rich-math-dialog" aria-label="修改公式" @cancel.prevent="closeMath"><form class="file-rich-`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
296. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:67` — `native-input-text`
   - 源码：`<input ref="input" v-model="query" class="text-control-inline" aria-label="搜索表情" placeholder="搜索表情…" autocomplete="off">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
297. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:68` — `native-button`
   - 源码：`<nav aria-label="表情分类"><button v-for="group in groups" :key="group.id" type="button" :aria-pressed="category === group.id" @click="category = group.id">{{ group`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
298. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:68` — `duplicate-implementation`
   - 源码：`<nav aria-label="表情分类"><button v-for="group in groups" :key="group.id" type="button" :aria-pressed="category === group.id" @click="category = group.id">{{ group`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
299. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:69` — `native-button`
   - 源码：`<p v-if="error" role="alert">{{ error }}<button type="button" @click="error = ''; loading = true; load()">重试</button></p>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
300. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:69` — `duplicate-implementation`
   - 源码：`<p v-if="error" role="alert">{{ error }}<button type="button" @click="error = ''; loading = true; load()">重试</button></p>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
301. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:72` — `native-button`
   - 源码：`<div class="file-rich-emoji-grid scroll-area"><button v-for="(item,index) in filtered" :key="item.unicode" type="button" :tabindex="index === activeEmoji ? 0 : `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
302. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:72` — `duplicate-implementation`
   - 源码：`<div class="file-rich-emoji-grid scroll-area"><button v-for="(item,index) in filtered" :key="item.unicode" type="button" :tabindex="index === activeEmoji ? 0 : `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
303. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:40` — `native-input-text`
   - 源码：`<label>链接地址<input ref="input" v-model="address" class="text-control-inline" :class="{ 'is-invalid': error !== '' }" :aria-invalid="error !== '' ? 'true' : undef`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
304. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:41` — `native-input-text`
   - 源码：`<label>显示文字<input v-model="label" class="text-control-inline" placeholder="链接文字" autocomplete="off"></label>`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
305. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:43` — `native-button`
   - 源码：`<div class="file-rich-popover-actions"><button v-if="existing" type="button" @click="remove">移除链接</button><button type="button" :disabled="!address" @click="cop`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
306. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:43` — `duplicate-implementation`
   - 源码：`<div class="file-rich-popover-actions"><button v-if="existing" type="button" @click="remove">移除链接</button><button type="button" :disabled="!address" @click="cop`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
307. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:43` — `duplicate-implementation`
   - 源码：`<div class="file-rich-popover-actions"><button v-if="existing" type="button" @click="remove">移除链接</button><button type="button" :disabled="!address" @click="cop`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
308. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:43` — `duplicate-implementation`
   - 源码：`<div class="file-rich-popover-actions"><button v-if="existing" type="button" @click="remove">移除链接</button><button type="button" :disabled="!address" @click="cop`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
309. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:43` — `duplicate-implementation`
   - 源码：`<div class="file-rich-popover-actions"><button v-if="existing" type="button" @click="remove">移除链接</button><button type="button" :disabled="!address" @click="cop`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
310. `src\renderer\src\editor\components\FileRichMarkdownSuggestions.vue:20` — `native-button`
   - 源码：`<button type="button" role="option" :id="`${menuId}-${index}`" :aria-selected="active === index" :class="{ 'is-active': active === index }" @mouseenter="emit('h`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
311. `src\renderer\src\editor\components\FileRichMarkdownSuggestions.vue:20` — `duplicate-implementation`
   - 源码：`<button type="button" role="option" :id="`${menuId}-${index}`" :aria-selected="active === index" :class="{ 'is-active': active === index }" @mouseenter="emit('h`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
312. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:71` — `native-button`
   - 源码：`<button type="button" class="file-rich-table-handle" :style="{ left: `${geometry.left}px`, top: `${geometry.row}px` }" aria-label="行操作" @mousedown.prevent @clic`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
313. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:71` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-rich-table-handle" :style="{ left: `${geometry.left}px`, top: `${geometry.row}px` }" aria-label="行操作" @mousedown.prevent @clic`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
314. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:74` — `native-button`
   - 源码：`<button type="button" class="file-rich-table-handle" :style="{ left: `${geometry.column}px`, top: `${geometry.top}px` }" aria-label="列操作" @mousedown.prevent @cl`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
315. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:74` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-rich-table-handle" :style="{ left: `${geometry.column}px`, top: `${geometry.top}px` }" aria-label="列操作" @mousedown.prevent @cl`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
316. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:79` — `native-button`
   - 源码：`<button v-for="action in richTableActions" :key="action.id" type="button" role="menuitem" :disabled="target === null || !canRunTableAction(editor, action.id, ta`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
317. `src\renderer\src\editor\components\FileRichMarkdownTableControls.vue:79` — `duplicate-implementation`
   - 源码：`<button v-for="action in richTableActions" :key="action.id" type="button" role="menuitem" :disabled="target === null || !canRunTableAction(editor, action.id, ta`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
318. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:45` — `native-button`
   - 源码：`<button type="button" class="file-rich-icon" :class="[`is-${item.id}`, { 'is-active': active(item.id) }]" :aria-label="item.label" :aria-pressed="active(item.id`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
319. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:45` — `duplicate-implementation`
   - 源码：`<button type="button" class="file-rich-icon" :class="[`is-${item.id}`, { 'is-active': active(item.id) }]" :aria-label="item.label" :aria-pressed="active(item.id`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
320. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:49` — `native-button`
   - 源码：`<button ref="trigger" type="button" class="file-rich-icon" aria-label="更多块" :aria-expanded="isOpen" :disabled="!state.enabled" @mousedown.prevent @click="openMo`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
321. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:49` — `duplicate-implementation`
   - 源码：`<button ref="trigger" type="button" class="file-rich-icon" aria-label="更多块" :aria-expanded="isOpen" :disabled="!state.enabled" @mousedown.prevent @click="openMo`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
322. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:53` — `native-button`
   - 源码：`<button type="button" role="menuitem" @mousedown.prevent @click="more('h4')">H4　标题 4</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
323. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:53` — `duplicate-implementation`
   - 源码：`<button type="button" role="menuitem" @mousedown.prevent @click="more('h4')">H4　标题 4</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
324. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:54` — `native-button`
   - 源码：`<button type="button" role="menuitem" @mousedown.prevent @click="more('h5')">H5　标题 5</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
325. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:54` — `duplicate-implementation`
   - 源码：`<button type="button" role="menuitem" @mousedown.prevent @click="more('h5')">H5　标题 5</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
326. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:55` — `native-button`
   - 源码：`<hr><button type="button" role="menuitem" @mousedown.prevent @click="more('toggle')">▸　折叠段落</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
327. `src\renderer\src\editor\components\FileRichMarkdownToolbar.vue:55` — `duplicate-implementation`
   - 源码：`<hr><button type="button" role="menuitem" @mousedown.prevent @click="more('toggle')">▸　折叠段落</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
328. `src\renderer\src\editor\components\FileSettingsSection.vue:161` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
329. `src\renderer\src\editor\components\FileTablePreview.vue:267` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
330. `src\renderer\src\editor\components\FileTablePreview.vue:274` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
331. `src\renderer\src\editor\components\FileTablePreview.vue:274` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
332. `src\renderer\src\editor\components\FileTablePreview.vue:345` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
333. `src\renderer\src\editor\components\FileTablePreview.vue:345` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
334. `src\renderer\src\editor\components\FileTreeView.vue:377` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
335. `src\renderer\src\editor\components\FileTreeView.vue:415` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
336. `src\renderer\src\editor\components\FileTreeView.vue:415` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
337. `src\renderer\src\editor\components\FileTreeView.vue:441` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
338. `src\renderer\src\editor\components\FileTreeView.vue:441` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
339. `src\renderer\src\git\components\GitHistoryView.vue:166` — `native-button`
   - 源码：`<button type="button" class="git-row git-row-open" :title="file.path" @click="openFile(file)">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
340. `src\renderer\src\git\components\GitHistoryView.vue:166` — `duplicate-implementation`
   - 源码：`<button type="button" class="git-row git-row-open" :title="file.path" @click="openFile(file)">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
341. `src\renderer\src\git\components\GitHistoryView.vue:209` — `native-button`
   - 源码：`<button type="button" class="git-commit-row" :title="`${commit.shortOid} ${commit.subject}`" @click="openCommit(commit)">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
342. `src\renderer\src\git\components\GitHistoryView.vue:209` — `duplicate-implementation`
   - 源码：`<button type="button" class="git-commit-row" :title="`${commit.shortOid} ${commit.subject}`" @click="openCommit(commit)">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
343. `src\renderer\src\git\components\GitPanel.vue:359` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
344. `src\renderer\src\git\components\GitPanel.vue:359` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
345. `src\renderer\src\git\components\GitPanel.vue:367` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
346. `src\renderer\src\git\components\GitPanel.vue:367` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
347. `src\renderer\src\git\components\GitPanel.vue:534` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
348. `src\renderer\src\git\components\GitPanel.vue:534` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
349. `src\renderer\src\git\components\GitSettingsSection.vue:421` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
350. `src\renderer\src\git\components\GitSettingsSection.vue:421` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
351. `src\renderer\src\git\components\GitSettingsSection.vue:489` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
352. `src\renderer\src\git\components\GitSettingsSection.vue:489` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
353. `src\renderer\src\memory\components\MemoryProfileEditorDialog.vue:183` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
354. `src\renderer\src\memory\components\MemoryProfileSection.vue:105` — `native-button`
   - 源码：`<button type="button" class="memory-asset-row" aria-haspopup="dialog" @click="viewing = record">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
355. `src\renderer\src\memory\components\MemoryProfileSection.vue:105` — `duplicate-implementation`
   - 源码：`<button type="button" class="memory-asset-row" aria-haspopup="dialog" @click="viewing = record">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
356. `src\renderer\src\memory\components\MemorySettingsSection.vue:256` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
357. `src\renderer\src\memory\components\MemorySettingsSection.vue:268` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
358. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:179` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
359. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:190` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
360. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:229` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
361. `src\renderer\src\memory\components\MemoryStyleSection.vue:61` — `native-button`
   - 源码：`<button type="button" class="memory-asset-row" aria-haspopup="dialog" @click="viewing = record">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
362. `src\renderer\src\memory\components\MemoryStyleSection.vue:61` — `duplicate-implementation`
   - 源码：`<button type="button" class="memory-asset-row" aria-haspopup="dialog" @click="viewing = record">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
363. `src\renderer\src\preferences\components\QuickCommandDialog.vue:158` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
364. `src\renderer\src\preferences\components\QuickCommandDialog.vue:181` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
365. `src\renderer\src\preferences\components\QuickCommandDialog.vue:181` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
366. `src\renderer\src\preferences\components\QuickCommandsSection.vue:191` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
367. `src\renderer\src\preferences\components\QuickSendSection.vue:103` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
368. `src\renderer\src\providers\components\AuthFlowDialog.vue:270` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
369. `src\renderer\src\providers\components\ModelInspector.vue:110` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
370. `src\renderer\src\providers\components\ModelInspector.vue:110` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
371. `src\renderer\src\providers\components\ModelSettingsView.vue:500` — `native-input-text`
   - 源码：`<input v-model="query" type="search" placeholder="搜索模型名称、ID 或供应商" class="text-control">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
372. `src\renderer\src\providers\components\ModelSettingsView.vue:527` — `native-button`
   - 源码：`<button type="button" class="model-settings__all-providers" :class="{ 'is-selected': selectedProviderId === null }" :aria-pressed="selectedProviderId === null" `
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
373. `src\renderer\src\providers\components\ModelSettingsView.vue:527` — `duplicate-implementation`
   - 源码：`<button type="button" class="model-settings__all-providers" :class="{ 'is-selected': selectedProviderId === null }" :aria-pressed="selectedProviderId === null" `
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
374. `src\renderer\src\providers\components\ModelSettingsView.vue:566` — `native-button`
   - 源码：`<button type="button" class="model-settings__model-select" :class="{ 'is-selected': selectedModel?.provider === model.provider && selectedModel?.id === model.id`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
375. `src\renderer\src\providers\components\ModelSettingsView.vue:566` — `duplicate-implementation`
   - 源码：`<button type="button" class="model-settings__model-select" :class="{ 'is-selected': selectedModel?.provider === model.provider && selectedModel?.id === model.id`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
376. `src\renderer\src\providers\components\ModelSettingsView.vue:571` — `native-button`
   - 源码：`<button type="button" role="switch" class="model-settings__visibility-switch" :class="{ 'is-on': !isHidden(model) }" :aria-checked="!isHidden(model)" :aria-labe`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
377. `src\renderer\src\providers\components\ModelSettingsView.vue:571` — `duplicate-implementation`
   - 源码：`<button type="button" role="switch" class="model-settings__visibility-switch" :class="{ 'is-on': !isHidden(model) }" :aria-checked="!isHidden(model)" :aria-labe`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
378. `src\renderer\src\providers\components\ProviderContextWindowSection.vue:202` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
379. `src\renderer\src\providers\components\ProviderContextWindowSection.vue:228` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
380. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:450` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
381. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:464` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
382. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:473` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
383. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:493` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
384. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:519` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
385. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:527` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
386. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:560` — `native-input-text`
   - 源码：`<input v-model="modelQuery" type="search" class="text-control" placeholder="模型 ID 或显示名">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
387. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:581` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
388. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:594` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
389. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:605` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
390. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:605` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
391. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:618` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
392. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:618` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
393. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:635` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
394. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:647` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
395. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:149` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
396. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:149` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
397. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:176` — `native-button`
   - 源码：`<button type="button" class="provider-first-picker__close" aria-label="关闭模型选择" @click="closePicker()">×</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
398. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:176` — `duplicate-implementation`
   - 源码：`<button type="button" class="provider-first-picker__close" aria-label="关闭模型选择" @click="closePicker()">×</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
399. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:180` — `native-button`
   - 源码：`<button type="button" class="provider-first-picker__inherit" @click="chooseInherited">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
400. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:180` — `duplicate-implementation`
   - 源码：`<button type="button" class="provider-first-picker__inherit" @click="chooseInherited">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
401. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:188` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
402. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:198` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
403. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:198` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
404. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:221` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
405. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:231` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
406. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:231` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
407. `src\renderer\src\providers\components\ProviderListItem.vue:42` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
408. `src\renderer\src\providers\components\ProviderListItem.vue:42` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
409. `src\renderer\src\resources\components\McpJsonImport.vue:150` — `native-button`
   - 源码：`<button type="button" class="pick" role="checkbox" :aria-label="'选择 ' + item.name"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
410. `src\renderer\src\resources\components\McpJsonImport.vue:150` — `duplicate-implementation`
   - 源码：`<button type="button" class="pick" role="checkbox" :aria-label="'选择 ' + item.name"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
411. `src\renderer\src\resources\components\McpServerDetail.vue:35` — `native-input-text`
   - 源码：`<input v-model="query" type="search" class="text-control" placeholder="搜索工具名称" :aria-label="item.name + ' 搜索工具名称'">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
412. `src\renderer\src\resources\components\McpServerEditor.vue:241` — `native-button`
   - 源码：`<button type="button" class="dialog-close-button" aria-label="关闭" :disabled="saving || importing" @click="cancel" />`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
413. `src\renderer\src\resources\components\McpServerEditor.vue:241` — `duplicate-implementation`
   - 源码：`<button type="button" class="dialog-close-button" aria-label="关闭" :disabled="saving || importing" @click="cancel" />`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
414. `src\renderer\src\resources\components\McpServerEditor.vue:268` — `native-input-text`
   - 源码：`<input id="mcp-name" v-model="form.name" class="text-control"  :disabled="!importDraft && !!editing[scene]" placeholder="my-server" spellcheck="false" :aria-inv`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
415. `src\renderer\src\resources\components\McpServerEditor.vue:277` — `native-input-text`
   - 源码：`<input id="mcp-appId" v-model="form.appId" class="text-control"   placeholder="cli_xxxxx" spellcheck="false" :aria-invalid="!!message('appId')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
416. `src\renderer\src\resources\components\McpServerEditor.vue:285` — `native-input-text`
   - 源码：`<input id="mcp-secret" v-model="form.secret" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="填写应用密钥" spellcheck="fals`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
417. `src\renderer\src\resources\components\McpServerEditor.vue:295` — `native-input-text`
   - 源码：`<input id="mcp-line" v-model="form.line" class="text-control"   placeholder="npx -y example-server" spellcheck="false" :aria-invalid="!!message('line')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
418. `src\renderer\src\resources\components\McpServerEditor.vue:306` — `native-input-text`
   - 源码：`<input class="text-control font-mono" :value="arg" :aria-label="i ? '参数 ' + i : '命令'" @input="updatePart(i, $event)">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
419. `src\renderer\src\resources\components\McpServerEditor.vue:318` — `native-input-text`
   - 源码：`<input id="mcp-url" v-model="form.url" class="text-control"   placeholder="https://example.com/mcp" spellcheck="false" :aria-invalid="!!message('url')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
420. `src\renderer\src\resources\components\McpServerEditor.vue:338` — `native-input-text`
   - 源码：`<input id="mcp-variable" v-model="form.variable" class="text-control"   placeholder="GITHUB_TOKEN" spellcheck="false" :aria-invalid="!!message('variable')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
421. `src\renderer\src\resources\components\McpServerEditor.vue:348` — `native-input-text`
   - 源码：`<input id="mcp-token" v-model="form.token" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="只填写令牌值" spellcheck="false"`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
422. `src\renderer\src\resources\components\McpServerEditor.vue:367` — `native-input-text`
   - 源码：`<input id="mcp-clientId" v-model="form.clientId" class="text-control"   placeholder="" spellcheck="false" :aria-invalid="!!message('clientId')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
423. `src\renderer\src\resources\components\McpServerEditor.vue:375` — `native-input-text`
   - 源码：`<input id="mcp-secretEnv" v-model="form.secretEnv" class="text-control"   placeholder="OAUTH_CLIENT_SECRET" spellcheck="false" :aria-invalid="!!message('secretE`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
424. `src\renderer\src\resources\components\McpServerEditor.vue:384` — `native-input-text`
   - 源码：`<input id="mcp-port" v-model="form.port" class="text-control"   placeholder="1–65535" spellcheck="false" :aria-invalid="!!message('port')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
425. `src\renderer\src\resources\components\McpServerEditor.vue:406` — `native-input-text`
   - 源码：`<input v-model="pair.key" class="text-control" :aria-label="keyLabel + '名称 ' + (i + 1)" placeholder="KEY">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
426. `src\renderer\src\resources\components\McpServerEditor.vue:407` — `native-input-text`
   - 源码：`<input v-model="pair.value" class="text-control" :aria-label="keyLabel + '值 ' + (i + 1)" placeholder="VALUE" autocomplete="off">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
427. `src\renderer\src\resources\components\McpServerEditor.vue:421` — `native-input-text`
   - 源码：`<input id="mcp-cwd" v-model="form.cwd" class="text-control"   placeholder="相对路径以会话目录为基准" spellcheck="false" :aria-invalid="!!message('cwd')">`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
428. `src\renderer\src\resources\components\McpServerEditor.vue:430` — `native-input-text`
   - 源码：`<input id="mcp-description" v-model="form.description" class="text-control"   placeholder="这套工具能做什么" spellcheck="false" :aria-invalid="!!message('description')"`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
429. `src\renderer\src\resources\components\McpServerMenu.vue:42` — `native-button`
   - 源码：`<button ref="trigger" type="button" class="more" aria-haspopup="menu" :aria-expanded="isOpen"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
430. `src\renderer\src\resources\components\McpServerMenu.vue:42` — `duplicate-implementation`
   - 源码：`<button ref="trigger" type="button" class="more" aria-haspopup="menu" :aria-expanded="isOpen"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
431. `src\renderer\src\resources\components\McpServerMenu.vue:52` — `native-button`
   - 源码：`<button v-for="item in items" :key="item.id" type="button" role="menuitem" tabindex="-1"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
432. `src\renderer\src\resources\components\McpServerMenu.vue:52` — `duplicate-implementation`
   - 源码：`<button v-for="item in items" :key="item.id" type="button" role="menuitem" tabindex="-1"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
433. `src\renderer\src\resources\components\McpServerRow.vue:38` — `native-button`
   - 源码：`<button :id="'mcp-server-' + item.name" type="button" class="identity" :aria-expanded="expanded" @click.stop="emit('expand')">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
434. `src\renderer\src\resources\components\McpServerRow.vue:38` — `duplicate-implementation`
   - 源码：`<button :id="'mcp-server-' + item.name" type="button" class="identity" :aria-expanded="expanded" @click.stop="emit('expand')">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
435. `src\renderer\src\resources\components\McpServerRow.vue:60` — `native-button`
   - 源码：`<button v-if="item.switchable" type="button" class="switch" role="switch" :aria-checked="item.enabled"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
436. `src\renderer\src\resources\components\McpServerRow.vue:60` — `duplicate-implementation`
   - 源码：`<button v-if="item.switchable" type="button" class="switch" role="switch" :aria-checked="item.enabled"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
437. `src\renderer\src\resources\components\McpServersSection.vue:101` — `duplicate-implementation`
   - 源码：`const button = document.getElementById('mcp-server-' + name)`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
438. `src\renderer\src\resources\components\McpServersSection.vue:299` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
439. `src\renderer\src\resources\components\McpServersSection.vue:322` — `native-button`
   - 源码：`<button v-for="option in counts" :key="option.id" class="mcp-cat" type="button"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
440. `src\renderer\src\resources\components\McpServersSection.vue:322` — `duplicate-implementation`
   - 源码：`<button v-for="option in counts" :key="option.id" class="mcp-cat" type="button"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
441. `src\renderer\src\resources\components\McpServersSection.vue:334` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
442. `src\renderer\src\resources\components\McpServersSection.vue:334` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
443. `src\renderer\src\resources\components\McpServersSection.vue:343` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
444. `src\renderer\src\resources\components\McpServersSection.vue:343` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
445. `src\renderer\src\resources\components\ResourceView.vue:214` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
446. `src\renderer\src\sessions\components\BackgroundTasksBar.vue:258` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
447. `src\renderer\src\sessions\components\BackgroundTasksBar.vue:258` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
448. `src\renderer\src\sessions\components\BackgroundTasksBar.vue:319` — `native-button`
   - 源码：`<button type="button" class="bg-agent" @click="openAgentDialog(agent)">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
449. `src\renderer\src\sessions\components\BackgroundTasksBar.vue:319` — `duplicate-implementation`
   - 源码：`<button type="button" class="bg-agent" @click="openAgentDialog(agent)">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
450. `src\renderer\src\sessions\components\ChatMessageItem.vue:685` — `native-button`
   - 源码：`<button type="button" class="block w-full rounded-desk-sm p-2 text-left whitespace-pre-wrap break-words"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
451. `src\renderer\src\sessions\components\ChatMessageItem.vue:685` — `duplicate-implementation`
   - 源码：`<button type="button" class="block w-full rounded-desk-sm p-2 text-left whitespace-pre-wrap break-words"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
452. `src\renderer\src\sessions\components\ChatTurnItem.vue:292` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
453. `src\renderer\src\sessions\components\ChatTurnItem.vue:292` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
454. `src\renderer\src\sessions\components\ChatTurnItem.vue:310` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
455. `src\renderer\src\sessions\components\ChatTurnItem.vue:310` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
456. `src\renderer\src\sessions\components\ExtensionDialog.vue:303` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
457. `src\renderer\src\sessions\components\ImageAnnotationCanvas.vue:116` — `native-button`
   - 源码：`<button v-for="item in items" :key="item.id" type="button"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
458. `src\renderer\src\sessions\components\ImageAnnotationCanvas.vue:116` — `duplicate-implementation`
   - 源码：`<button v-for="item in items" :key="item.id" type="button"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
459. `src\renderer\src\sessions\components\MemoryInjectionDialog.vue:375` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
460. `src\renderer\src\sessions\components\MemoryInjectionDialog.vue:375` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
461. `src\renderer\src\sessions\components\MemoryInjectionDialog.vue:403` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
462. `src\renderer\src\sessions\components\MemoryInjectionDialog.vue:403` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
463. `src\renderer\src\sessions\components\PresentCard.vue:289` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
464. `src\renderer\src\sessions\components\PresentCard.vue:289` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
465. `src\renderer\src\sessions\components\PresentCard.vue:316` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
466. `src\renderer\src\sessions\components\PresentCard.vue:316` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
467. `src\renderer\src\sessions\components\PresentCard.vue:338` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
468. `src\renderer\src\sessions\components\PresentCard.vue:349` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
469. `src\renderer\src\sessions\components\PresentCard.vue:393` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
470. `src\renderer\src\sessions\components\PresentCard.vue:393` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
471. `src\renderer\src\sessions\components\PresentCard.vue:399` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
472. `src\renderer\src\sessions\components\PresentCard.vue:399` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
473. `src\renderer\src\sessions\components\PromptComposer.vue:2077` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
474. `src\renderer\src\sessions\components\PromptComposer.vue:2077` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
475. `src\renderer\src\sessions\components\PromptComposer.vue:2088` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
476. `src\renderer\src\sessions\components\PromptComposer.vue:2088` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
477. `src\renderer\src\sessions\components\PromptImageMaterials.vue:90` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
478. `src\renderer\src\sessions\components\PromptImageMaterials.vue:110` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
479. `src\renderer\src\sessions\components\PromptImageMaterials.vue:110` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
480. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:107` — `native-button`
   - 源码：`<button type="button" class="sa-handle" aria-label="展开会话快照" @click="emit('toggle')">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
481. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:107` — `duplicate-implementation`
   - 源码：`<button type="button" class="sa-handle" aria-label="展开会话快照" @click="emit('toggle')">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
482. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:119` — `native-button`
   - 源码：`<button type="button" class="sa-toggle" aria-label="收起会话快照" @click="emit('toggle')">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
483. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:119` — `duplicate-implementation`
   - 源码：`<button type="button" class="sa-toggle" aria-label="收起会话快照" @click="emit('toggle')">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
484. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:127` — `native-button`
   - 源码：`<button type="button" class="sa-group-toggle" :aria-expanded="open[group.key]" @click="open[group.key] = !open[group.key]">`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
485. `src\renderer\src\sessions\components\SessionArtifactsRail.vue:127` — `duplicate-implementation`
   - 源码：`<button type="button" class="sa-group-toggle" :aria-expanded="open[group.key]" @click="open[group.key] = !open[group.key]">`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
486. `src\renderer\src\sessions\components\SubAgentCard.vue:99` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
487. `src\renderer\src\sessions\components\SubAgentCard.vue:99` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
488. `src\renderer\src\sessions\components\SubAgentDialog.vue:304` — `native-button`
   - 源码：`<button type="button" class="dialog-close-button" aria-label="关闭" @click="emit('close')"></button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
489. `src\renderer\src\sessions\components\SubAgentDialog.vue:304` — `duplicate-implementation`
   - 源码：`<button type="button" class="dialog-close-button" aria-label="关闭" @click="emit('close')"></button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
490. `src\renderer\src\sessions\components\SubAgentDialog.vue:309` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
491. `src\renderer\src\sessions\components\SubAgentDialog.vue:309` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
492. `src\renderer\src\sessions\components\SubAgentDialog.vue:344` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
493. `src\renderer\src\sessions\components\SubAgentDialog.vue:344` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
494. `src\renderer\src\sessions\components\SubAgentDialog.vue:432` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
495. `src\renderer\src\sessions\components\SubAgentDialog.vue:432` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
496. `src\renderer\src\sessions\components\SubAgentDialog.vue:439` — `native-button`
   - 源码：`<button type="button" class="control-button-primary" @click="emit('close')">关闭</button>`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
497. `src\renderer\src\sessions\components\SubAgentDialog.vue:439` — `duplicate-implementation`
   - 源码：`<button type="button" class="control-button-primary" @click="emit('close')">关闭</button>`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
498. `src\renderer\src\sessions\components\TurnBranchSwitcher.vue:27` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
499. `src\renderer\src\sessions\components\TurnBranchSwitcher.vue:27` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
500. `src\renderer\src\sessions\components\TurnBranchSwitcher.vue:39` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
501. `src\renderer\src\sessions\components\TurnBranchSwitcher.vue:39` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
502. `src\renderer\src\sessions\components\UsageDailyTable.vue:36` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
503. `src\renderer\src\sessions\components\UsageDailyTable.vue:36` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
504. `src\renderer\src\sessions\components\UsageDistributionList.vue:25` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
505. `src\renderer\src\sessions\components\UsageDistributionList.vue:25` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
506. `src\renderer\src\sessions\components\UsageSessionList.vue:32` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
507. `src\renderer\src\sessions\components\UsageSessionList.vue:32` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
508. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:132` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
509. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:132` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
510. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:145` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
511. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:145` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
512. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:158` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
513. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:158` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
514. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:185` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
515. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:185` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
516. `src\renderer\src\shell\components\AppShell.vue:143` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
517. `src\renderer\src\shell\components\AppShell.vue:143` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
518. `src\renderer\src\shell\components\AppTitleBar.vue:298` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
519. `src\renderer\src\shell\components\AppTitleBar.vue:298` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
520. `src\renderer\src\shell\components\PluginListPane.vue:64` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
521. `src\renderer\src\shell\components\PluginListPane.vue:93` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
522. `src\renderer\src\shell\components\PluginListPane.vue:93` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
523. `src\renderer\src\shell\components\PluginListPane.vue:103` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
524. `src\renderer\src\shell\components\PluginListPane.vue:103` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
525. `src\renderer\src\shell\components\RightPanelTabs.vue:29` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
526. `src\renderer\src\shell\components\RightPanelTabs.vue:29` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
527. `src\renderer\src\ui\AppButton.vue:50` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
528. `src\renderer\src\ui\AppButton.vue:50` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
529. `src\renderer\src\ui\AppRadioGroup.vue:95` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
530. `src\renderer\src\ui\AppRadioGroup.vue:95` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
531. `src\renderer\src\ui\AppSegmented.vue:103` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
532. `src\renderer\src\ui\AppSegmented.vue:103` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
533. `src\renderer\src\ui\AppSelect.vue:115` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
534. `src\renderer\src\ui\AppSelect.vue:115` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
535. `src\renderer\src\ui\AppSelectList.vue:296` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
536. `src\renderer\src\ui\AppSelectList.vue:312` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
537. `src\renderer\src\ui\AppSelectList.vue:312` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
538. `src\renderer\src\ui\AppSelectList.vue:376` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
539. `src\renderer\src\ui\AppSelectList.vue:376` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
540. `src\renderer\src\ui\markdown-shared.ts:20` — `native-button`
   - 源码：`return `<div class="markdown-code-block"><div class="markdown-code-header"><span class="markdown-code-language">${escapeHtml(label)}</span><button type="button"`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
541. `src\renderer\src\ui\markdown-shared.ts:20` — `duplicate-implementation`
   - 源码：`return `<div class="markdown-code-block"><div class="markdown-code-header"><span class="markdown-code-language">${escapeHtml(label)}</span><button type="button"`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
542. `src\renderer\src\ui\markdown.ts:53` — `native-button`
   - 源码：`return `<button type="button" class="markdown-link" data-markdown-link="${escapeHtml(href)}" title="${escapeHtml(`复制链接地址：${href}`)}">${this.parser.parseInline(t`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
543. `src\renderer\src\ui\markdown.ts:53` — `duplicate-implementation`
   - 源码：`return `<button type="button" class="markdown-link" data-markdown-link="${escapeHtml(href)}" title="${escapeHtml(`复制链接地址：${href}`)}">${this.parser.parseInline(t`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
544. `src\renderer\src\ui\MarkdownContent.vue:45` — `duplicate-implementation`
   - 源码：`const button = target.closest('button')`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
545. `src\renderer\src\updates\components\VersionUpdateSection.vue:470` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
546. `src\renderer\src\updates\components\VersionUpdateSection.vue:470` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
547. `src\renderer\src\workspace\components\WorkspaceTabBar.vue:311` — `native-input-text`
   - 源码：`<input`
   - 提示：→ form/input.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
548. `src\renderer\src\workspace\components\WorkspaceTabBar.vue:322` — `native-button`
   - 源码：`<button`
   - 提示：→ general/button.md（须按判据 E 对照契约逐维判定；已有封装不自动合规）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
549. `src\renderer\src\workspace\components\WorkspaceTabBar.vue:322` — `duplicate-implementation`
   - 源码：`<button`
   - 提示：疑似已有「Button」实现，对照 general/button.md（general）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### form（3242）

1. `docs\项目地图.html:1207` — `native-select`
   - 源码：`<div class="sidebar-controls"><div><label class="sr-only" for="search">搜索模块、功能或路径</label><input class="search" id="search" type="search" placeholder="搜索功能、模块或路径`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2. `docs\项目地图.html:1207` — `duplicate-implementation`
   - 源码：`<div class="sidebar-controls"><div><label class="sr-only" for="search">搜索模块、功能或路径</label><input class="search" id="search" type="search" placeholder="搜索功能、模块或路径`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3. `docs\项目地图.html:1207` — `duplicate-implementation`
   - 源码：`<div class="sidebar-controls"><div><label class="sr-only" for="search">搜索模块、功能或路径</label><input class="search" id="search" type="search" placeholder="搜索功能、模块或路径`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
4. `docs\项目地图.html:1258` — `native-select`
   - 源码：`<div class="flow-selector"><label for="flow-select">业务场景</label><select id="flow-select"></select></div><h2 id="flow-name" class="flow-title"></h2><p id="flow-s`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
5. `docs\项目地图.html:1258` — `duplicate-implementation`
   - 源码：`<div class="flow-selector"><label for="flow-select">业务场景</label><select id="flow-select"></select></div><h2 id="flow-name" class="flow-title"></h2><p id="flow-s`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
6. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
7. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
8. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
9. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
10. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:41` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
11. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:41` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
12. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:254` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
13. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:254` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
14. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
15. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
16. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
17. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
18. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:895` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
19. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:895` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
20. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:927` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
21. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:927` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
22. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1140` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
23. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1140` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
24. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1353` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
25. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1353` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
26. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1566` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
27. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1566` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
28. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1778` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
29. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1778` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
30. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1810` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
31. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1810` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
32. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1958` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
33. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:1958` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
34. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2001` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
35. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2001` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
36. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2214` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
37. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2214` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
38. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2427` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
39. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2427` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
40. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2640` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
41. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2640` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
42. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2853` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
43. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:2853` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
44. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13312` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
45. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13312` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
46. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13525` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
47. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13525` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
48. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13753` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
49. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13753` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
50. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13966` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
51. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:13966` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
52. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14179` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
53. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14179` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
54. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
55. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
56. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14605` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
57. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14605` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
58. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14818` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
59. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:14818` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
60. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15031` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
61. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15031` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
62. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15244` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
63. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15244` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
64. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15457` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
65. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15457` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
66. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15481` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
67. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15481` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
68. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15694` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
69. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15694` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
70. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15907` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
71. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:15907` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
72. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16120` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
73. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16120` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
74. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
75. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
76. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16546` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
77. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16546` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
78. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
79. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
80. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
81. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:16972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
82. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17185` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
83. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17185` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
84. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
85. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
86. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17611` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
87. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17611` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
88. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17824` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
89. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17824` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
90. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17856` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
91. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:17856` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
92. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18069` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
93. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18069` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
94. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18282` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
95. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18282` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
96. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18495` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
97. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18495` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
98. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18707` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
99. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18707` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
100. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18729` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
101. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18729` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
102. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18765` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
103. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18765` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
104. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18952` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
105. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18952` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
106. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18985` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
107. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:18985` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
108. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19198` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
109. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19198` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
110. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19411` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
111. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19411` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
112. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19624` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
113. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19624` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
114. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19837` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
115. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:19837` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
116. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20050` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
117. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20050` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
118. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20263` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
119. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20263` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
120. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20476` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
121. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20476` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
122. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20689` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
123. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20689` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
124. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
125. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:20858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
126. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21071` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
127. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21071` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
128. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21111` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
129. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21111` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
130. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21323` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
131. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21323` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
132. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
133. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
134. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21575` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
135. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21575` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
136. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21788` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
137. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:21788` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
138. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22000` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
139. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22000` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
140. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22213` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
141. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22213` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
142. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22426` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
143. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22426` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
144. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22799` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
145. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:22799` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
146. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23011` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
147. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23011` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
148. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23048` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
149. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23048` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
150. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23060` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
151. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23060` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
152. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
153. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
154. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23485` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
155. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23485` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
156. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23697` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
157. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23697` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
158. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23909` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
159. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23909` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
160. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23945` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
161. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23945` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
162. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23980` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
163. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:23980` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
164. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24229` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
165. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24229` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
166. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24478` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
167. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24478` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
168. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24516` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
169. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24516` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
170. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24546` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
171. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24546` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
172. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
173. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
174. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24831` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
175. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24831` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
176. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24903` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
177. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24903` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
178. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24935` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
179. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24935` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
180. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24967` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
181. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:24967` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
182. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25003` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
183. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25003` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
184. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
185. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
186. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25117` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
187. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25117` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
188. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25148` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
189. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25148` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
190. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
191. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
192. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25617` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
193. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25617` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
194. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25829` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
195. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:25829` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
196. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26167` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
197. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26167` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
198. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26379` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
199. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26379` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
200. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26417` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
201. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26417` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
202. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26841` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
203. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26841` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
204. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26874` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
205. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:26874` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
206. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27087` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
207. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27087` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
208. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27111` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
209. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27111` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
210. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27149` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
211. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27149` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
212. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
213. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
214. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27437` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
215. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27437` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
216. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
217. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
218. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27679` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
219. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27679` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
220. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27711` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
221. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27711` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
222. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27743` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
223. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27743` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
224. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27955` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
225. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:27955` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
226. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:28168` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
227. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:28168` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
228. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:28381` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
229. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:28381` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
230. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:42590` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
231. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:42590` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
232. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:42802` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
233. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:42802` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
234. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43016` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
235. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43016` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
236. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43338` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
237. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43338` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
238. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43551` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
239. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43551` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
240. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
241. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
242. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43977` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
243. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:43977` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
244. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44190` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
245. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44190` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
246. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44403` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
247. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44403` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
248. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44616` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
249. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44616` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
250. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44829` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
251. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:44829` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
252. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45042` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
253. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45042` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
254. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45255` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
255. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45255` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
256. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45468` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
257. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45468` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
258. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
259. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
260. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45894` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
261. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:45894` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
262. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46107` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
263. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46107` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
264. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46320` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
265. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46320` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
266. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
267. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
268. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46746` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
269. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46746` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
270. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46959` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
271. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:46959` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
272. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
273. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
274. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47385` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
275. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47385` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
276. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47598` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
277. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47598` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
278. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47811` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
279. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:47811` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
280. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48024` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
281. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48024` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
282. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48237` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
283. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48237` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
284. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48450` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
285. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48450` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
286. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48472` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
287. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:48472` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
288. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62010` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
289. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62010` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
290. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62222` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
291. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62222` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
292. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62253` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
293. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62253` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
294. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62441` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
295. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62441` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
296. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62682` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
297. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62682` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
298. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62720` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
299. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62720` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
300. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62933` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
301. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:62933` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
302. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63146` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
303. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63146` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
304. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63185` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
305. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63185` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
306. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
307. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
308. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63611` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
309. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63611` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
310. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63824` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
311. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:63824` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
312. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64036` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
313. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64036` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
314. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64249` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
315. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64249` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
316. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64462` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
317. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64462` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
318. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64675` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
319. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64675` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
320. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64862` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
321. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:64862` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
322. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65049` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
323. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65049` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
324. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65236` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
325. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65236` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
326. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65260` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
327. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65260` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
328. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65598` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
329. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65598` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
330. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65936` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
331. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:65936` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
332. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66149` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
333. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66149` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
334. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
335. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
336. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66575` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
337. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66575` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
338. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66609` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
339. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66609` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
340. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66830` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
341. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66830` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
342. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66868` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
343. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66868` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
344. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
345. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
346. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66938` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
347. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66938` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
348. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66968` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
349. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:66968` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
350. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67180` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
351. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67180` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
352. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
353. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
354. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
355. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:67604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
356. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68216` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
357. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68216` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
358. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
359. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
360. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68641` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
361. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68641` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
362. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68749` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
363. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:68749` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
364. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69003` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
365. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69003` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
366. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69216` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
367. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69216` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
368. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69429` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
369. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69429` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
370. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69823` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
371. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69823` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
372. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69893` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
373. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:69893` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
374. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70277` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
375. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70277` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
376. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70489` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
377. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70489` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
378. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70849` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
379. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:70849` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
380. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71062` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
381. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71062` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
382. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71275` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
383. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71275` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
384. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71488` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
385. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71488` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
386. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71701` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
387. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71701` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
388. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71913` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
389. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:71913` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
390. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72126` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
391. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72126` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
392. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72151` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
393. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72151` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
394. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72364` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
395. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72364` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
396. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72396` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
397. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72396` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
398. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72609` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
399. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72609` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
400. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
401. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
402. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72677` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
403. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72677` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
404. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72865` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
405. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:72865` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
406. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
407. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
408. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
409. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
410. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86899` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
411. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:86899` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
412. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87904` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
413. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87904` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
414. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87940` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
415. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87940` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
416. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87966` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
417. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87966` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
418. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87995` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
419. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:87995` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
420. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88208` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
421. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88208` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
422. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88421` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
423. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88421` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
424. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88634` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
425. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88634` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
426. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88847` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
427. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:88847` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
428. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89060` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
429. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89060` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
430. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
431. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
432. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89486` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
433. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89486` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
434. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89699` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
435. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:89699` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
436. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91162` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
437. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91162` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
438. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91375` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
439. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91375` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
440. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91588` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
441. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:91588` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
442. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
443. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
444. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
445. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
446. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93924` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
447. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93924` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
448. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93964` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
449. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:93964` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
450. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94177` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
451. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94177` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
452. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94389` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
453. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94389` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
454. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94422` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
455. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94422` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
456. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94451` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
457. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94451` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
458. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94529` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
459. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94529` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
460. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94740` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
461. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94740` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
462. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94763` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
463. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94763` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
464. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
465. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:94976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
466. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95189` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
467. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95189` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
468. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95402` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
469. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95402` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
470. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95582` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
471. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95582` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
472. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95762` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
473. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95762` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
474. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95796` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
475. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:95796` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
476. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96008` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
477. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96008` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
478. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96221` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
479. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96221` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
480. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96434` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
481. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96434` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
482. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96455` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
483. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96455` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
484. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96668` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
485. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:96668` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
486. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:109835` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
487. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:109835` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
488. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:123946` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
489. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:123946` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
490. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124104` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
491. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124104` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
492. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124123` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
493. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124123` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
494. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124139` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
495. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124139` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
496. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124351` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
497. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124351` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
498. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124563` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
499. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:124563` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
500. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
501. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
502. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125124` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
503. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125124` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
504. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125311` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
505. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125311` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
506. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125523` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
507. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125523` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
508. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125560` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
509. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125560` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
510. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125771` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
511. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125771` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
512. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125983` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
513. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:125983` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
514. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:126022` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
515. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:126022` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
516. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:126234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
517. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:126234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
518. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141521` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
519. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141521` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
520. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141552` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
521. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141552` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
522. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141765` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
523. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141765` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
524. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141978` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
525. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:141978` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
526. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142190` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
527. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142190` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
528. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142206` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
529. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142206` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
530. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142419` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
531. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:142419` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
532. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143040` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
533. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143040` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
534. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143541` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
535. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143541` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
536. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143754` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
537. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143754` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
538. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143967` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
539. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:143967` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
540. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144020` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
541. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144020` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
542. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144053` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
543. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144053` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
544. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144265` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
545. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144265` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
546. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144296` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
547. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144296` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
548. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144328` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
549. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144328` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
550. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144360` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
551. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144360` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
552. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144572` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
553. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144572` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
554. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144784` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
555. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144784` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
556. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144995` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
557. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:144995` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
558. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:145021` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
559. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:145021` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
560. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:145502` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
561. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:145502` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
562. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:147584` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
563. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:147584` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
564. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150286` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
565. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150286` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
566. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
567. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
568. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150554` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
569. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150554` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
570. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150766` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
571. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:150766` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
572. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151345` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
573. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151345` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
574. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151402` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
575. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151402` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
576. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151459` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
577. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151459` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
578. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151516` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
579. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151516` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
580. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151573` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
581. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151573` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
582. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151630` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
583. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151630` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
584. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151687` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
585. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151687` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
586. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151744` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
587. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151744` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
588. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151801` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
589. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151801` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
590. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
591. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
592. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
593. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
594. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
595. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:151972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
596. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152029` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
597. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152029` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
598. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
599. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
600. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
601. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
602. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
603. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
604. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152257` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
605. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152257` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
606. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152314` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
607. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152314` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
608. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
609. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
610. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
611. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
612. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152485` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
613. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152485` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
614. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152542` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
615. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152542` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
616. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152599` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
617. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152599` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
618. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152690` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
619. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152690` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
620. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152725` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
621. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152725` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
622. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152913` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
623. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:152913` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
624. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153124` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
625. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153124` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
626. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153337` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
627. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153337` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
628. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
629. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
630. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153440` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
631. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153440` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
632. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153652` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
633. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153652` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
634. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153865` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
635. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:153865` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
636. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154078` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
637. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154078` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
638. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154291` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
639. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154291` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
640. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154504` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
641. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154504` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
642. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154717` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
643. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154717` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
644. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154930` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
645. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:154930` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
646. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
647. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
648. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155181` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
649. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155181` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
650. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155219` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
651. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155219` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
652. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155406` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
653. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155406` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
654. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155450` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
655. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155450` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
656. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155663` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
657. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155663` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
658. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155876` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
659. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155876` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
660. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155914` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
661. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155914` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
662. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155960` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
663. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:155960` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
664. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
665. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
666. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
667. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
668. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156416` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
669. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156416` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
670. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156629` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
671. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156629` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
672. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156842` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
673. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156842` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
674. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156880` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
675. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:156880` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
676. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157162` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
677. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157162` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
678. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157204` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
679. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157204` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
680. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157251` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
681. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157251` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
682. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157283` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
683. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157283` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
684. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157317` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
685. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157317` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
686. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157383` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
687. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157383` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
688. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157596` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
689. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:157596` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
690. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158257` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
691. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158257` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
692. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158295` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
693. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158295` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
694. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
695. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
696. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
697. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
698. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158409` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
699. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158409` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
700. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158468` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
701. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158468` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
702. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
703. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
704. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158894` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
705. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:158894` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
706. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159107` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
707. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159107` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
708. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159320` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
709. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159320` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
710. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
711. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
712. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159746` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
713. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159746` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
714. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159959` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
715. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:159959` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
716. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
717. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
718. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160384` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
719. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160384` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
720. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160597` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
721. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160597` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
722. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160810` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
723. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:160810` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
724. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161023` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
725. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161023` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
726. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161236` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
727. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161236` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
728. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161449` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
729. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161449` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
730. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161662` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
731. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161662` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
732. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161875` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
733. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:161875` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
734. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162088` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
735. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162088` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
736. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162301` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
737. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162301` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
738. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162514` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
739. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162514` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
740. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162727` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
741. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162727` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
742. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162940` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
743. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:162940` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
744. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163153` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
745. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163153` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
746. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163191` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
747. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163191` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
748. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163229` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
749. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163229` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
750. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163442` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
751. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163442` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
752. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
753. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:163972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
754. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164159` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
755. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164159` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
756. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164481` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
757. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164481` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
758. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164803` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
759. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164803` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
760. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164834` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
761. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:164834` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
762. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165047` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
763. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165047` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
764. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
765. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
766. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165125` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
767. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165125` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
768. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165372` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
769. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165372` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
770. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165641` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
771. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165641` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
772. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165854` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
773. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:165854` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
774. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166375` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
775. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166375` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
776. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166421` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
777. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166421` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
778. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166457` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
779. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166457` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
780. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166491` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
781. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166491` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
782. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166813` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
783. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:166813` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
784. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167337` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
785. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167337` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
786. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
787. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
788. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167480` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
789. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167480` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
790. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167512` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
791. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167512` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
792. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167551` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
793. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167551` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
794. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167586` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
795. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167586` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
796. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167650` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
797. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167650` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
798. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167690` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
799. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167690` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
800. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167731` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
801. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167731` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
802. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167944` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
803. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:167944` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
804. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168157` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
805. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168157` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
806. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168370` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
807. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168370` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
808. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168583` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
809. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168583` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
810. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168796` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
811. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:168796` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
812. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169009` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
813. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169009` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
814. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169222` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
815. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169222` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
816. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169435` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
817. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169435` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
818. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169648` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
819. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169648` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
820. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169861` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
821. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:169861` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
822. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170074` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
823. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170074` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
824. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170287` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
825. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170287` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
826. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170500` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
827. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170500` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
828. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170713` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
829. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170713` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
830. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170926` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
831. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170926` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
832. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170964` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
833. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:170964` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
834. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171002` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
835. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171002` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
836. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171040` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
837. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171040` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
838. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171078` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
839. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171078` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
840. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171135` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
841. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171135` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
842. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
843. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
844. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171380` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
845. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171380` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
846. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171593` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
847. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171593` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
848. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171806` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
849. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171806` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
850. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171838` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
851. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:171838` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
852. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172127` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
853. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172127` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
854. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172340` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
855. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172340` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
856. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172552` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
857. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172552` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
858. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
859. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
860. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172977` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
861. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:172977` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
862. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173055` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
863. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173055` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
864. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173267` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
865. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173267` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
866. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173283` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
867. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173283` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
868. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
869. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
870. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173545` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
871. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173545` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
872. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173703` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
873. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173703` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
874. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173916` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
875. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:173916` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
876. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174129` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
877. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174129` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
878. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174342` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
879. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174342` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
880. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174555` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
881. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174555` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
882. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174768` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
883. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174768` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
884. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174981` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
885. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:174981` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
886. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175194` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
887. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175194` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
888. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175407` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
889. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175407` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
890. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175620` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
891. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175620` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
892. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175833` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
893. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:175833` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
894. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176046` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
895. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176046` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
896. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176259` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
897. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176259` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
898. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176488` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
899. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176488` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
900. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176701` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
901. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176701` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
902. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176914` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
903. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:176914` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
904. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177127` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
905. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177127` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
906. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177159` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
907. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177159` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
908. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
909. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
910. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177584` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
911. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177584` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
912. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177622` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
913. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177622` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
914. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
915. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
916. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177696` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
917. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177696` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
918. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177734` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
919. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177734` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
920. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177946` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
921. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:177946` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
922. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178134` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
923. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178134` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
924. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178166` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
925. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178166` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
926. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178197` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
927. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178197` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
928. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178410` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
929. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178410` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
930. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178454` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
931. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178454` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
932. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178667` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
933. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178667` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
934. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178879` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
935. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:178879` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
936. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
937. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
938. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
939. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
940. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
941. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:179986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
942. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180199` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
943. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180199` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
944. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180412` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
945. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180412` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
946. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180625` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
947. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180625` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
948. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180838` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
949. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:180838` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
950. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:181051` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
951. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:181051` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
952. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:181435` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
953. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:181435` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
954. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
955. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
956. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
957. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
958. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184816` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
959. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:184816` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
960. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185028` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
961. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185028` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
962. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185240` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
963. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185240` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
964. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
965. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
966. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185664` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
967. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185664` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
968. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185696` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
969. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185696` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
970. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185909` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
971. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185909` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
972. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185945` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
973. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:185945` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
974. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186158` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
975. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186158` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
976. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186196` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
977. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186196` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
978. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186408` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
979. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186408` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
980. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186449` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
981. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186449` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
982. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186487` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
983. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186487` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
984. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186555` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
985. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186555` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
986. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186588` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
987. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186588` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
988. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186638` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
989. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186638` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
990. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186693` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
991. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186693` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
992. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186729` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
993. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186729` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
994. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186767` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
995. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186767` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
996. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186980` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
997. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:186980` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
998. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187193` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
999. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187193` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1000. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187406` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1001. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187406` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1002. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187619` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1003. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187619` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1004. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187651` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1005. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187651` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1006. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1007. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1008. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187896` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1009. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:187896` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1010. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188109` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1011. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188109` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1012. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188321` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1013. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188321` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1014. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1015. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1016. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188564` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1017. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188564` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1018. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188602` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1019. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188602` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1020. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188843` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1021. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:188843` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1022. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189139` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1023. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189139` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1024. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189195` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1025. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189195` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1026. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189725` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1027. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:189725` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1028. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:197664` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1029. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:197664` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1030. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:203234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1031. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:203234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1032. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:211054` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1033. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:211054` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1034. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:217126` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1035. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:217126` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1036. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:221799` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1037. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:221799` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1038. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:226472` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1039. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:226472` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1040. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:233396` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1041. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:233396` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1042. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:241519` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1043. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:241519` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1044. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:242781` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1045. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:242781` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1046. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:248313` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1047. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:248313` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1048. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:254619` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1049. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:254619` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1050. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:256082` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1051. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:256082` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1052. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:257174` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1053. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:257174` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1054. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:262707` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1055. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:262707` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1056. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:264172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1057. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:264172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1058. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:270484` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1059. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:270484` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1060. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:276502` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1061. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:276502` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1062. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:277764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1063. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:277764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1064. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:279227` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1065. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:279227` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1066. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:283900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1067. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:283900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1068. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:291035` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1069. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:291035` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1070. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:292704` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1071. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:292704` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1072. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294373` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1073. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294373` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1074. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294586` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1075. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294586` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1076. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294798` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1077. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294798` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1078. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294836` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1079. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294836` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1080. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294874` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1081. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294874` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1082. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1083. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:294976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1084. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295033` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1085. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295033` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1086. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295246` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1087. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295246` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1088. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295459` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1089. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295459` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1090. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295672` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1091. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295672` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1092. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295885` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1093. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:295885` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1094. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296098` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1095. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296098` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1096. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296141` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1097. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296141` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1098. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296353` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1099. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296353` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1100. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296566` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1101. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296566` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1102. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296779` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1103. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296779` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1104. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296991` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1105. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:296991` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1106. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297203` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1107. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297203` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1108. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297415` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1109. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297415` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1110. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297602` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1111. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297602` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1112. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297815` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1113. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297815` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1114. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297845` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1115. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297845` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1116. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297888` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1117. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297888` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1118. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297928` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1119. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297928` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1120. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297971` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1121. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:297971` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1122. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298184` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1123. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298184` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1124. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298397` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1125. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298397` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1126. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298434` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1127. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298434` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1128. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298463` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1129. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298463` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1130. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298501` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1131. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298501` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1132. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298714` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1133. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298714` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1134. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298926` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1135. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298926` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1136. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298961` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1137. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:298961` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1138. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299000` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1139. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299000` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1140. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1141. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1142. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299215` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1143. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299215` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1144. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1145. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1146. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299466` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1147. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299466` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1148. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299653` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1149. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299653` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1150. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299698` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1151. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299698` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1152. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299742` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1153. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299742` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1154. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299780` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1155. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299780` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1156. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299798` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1157. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299798` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1158. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299876` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1159. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299876` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1160. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1161. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1162. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299942` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1163. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:299942` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1164. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300155` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1165. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300155` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1166. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300187` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1167. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300187` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1168. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300374` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1169. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300374` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1170. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300561` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1171. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300561` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1172. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1173. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1174. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300985` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1175. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:300985` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1176. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301197` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1177. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301197` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1178. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301254` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1179. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301254` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1180. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1181. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:301467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1182. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315300` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1183. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315300` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1184. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315486` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1185. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315486` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1186. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315699` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1187. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315699` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1188. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315912` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1189. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:315912` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1190. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316125` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1191. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316125` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1192. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316312` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1193. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316312` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1194. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316525` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1195. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316525` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1196. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316738` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1197. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316738` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1198. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316949` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1199. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:316949` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1200. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317136` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1201. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317136` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1202. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317349` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1203. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317349` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1204. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317562` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1205. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317562` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1206. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317775` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1207. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317775` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1208. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317987` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1209. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:317987` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1210. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1211. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1212. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331311` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1213. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331311` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1214. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331524` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1215. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331524` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1216. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331784` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1217. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:331784` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1218. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1219. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1220. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1221. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1222. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332460` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1223. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332460` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1224. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332647` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1225. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332647` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1226. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332834` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1227. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:332834` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1228. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333021` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1229. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333021` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1230. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333057` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1231. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333057` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1232. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333269` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1233. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333269` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1234. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1235. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1236. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333560` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1237. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333560` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1238. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1239. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1240. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1241. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:333986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1242. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334199` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1243. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334199` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1244. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334412` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1245. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334412` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1246. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334444` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1247. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334444` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1248. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334473` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1249. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334473` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1250. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334685` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1251. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334685` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1252. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334715` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1253. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334715` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1254. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334744` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1255. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334744` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1256. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334777` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1257. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334777` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1258. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334855` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1259. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334855` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1260. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334895` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1261. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334895` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1262. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334973` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1263. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:334973` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1264. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1265. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1266. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1267. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1268. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335432` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1269. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335432` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1270. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335497` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1271. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335497` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1272. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1273. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:335533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1274. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336046` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1275. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336046` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1276. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1277. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1278. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336447` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1279. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336447` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1280. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336660` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1281. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:336660` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1282. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337173` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1283. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337173` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1284. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337386` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1285. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337386` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1286. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337424` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1287. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337424` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1288. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337637` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1289. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337637` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1290. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1291. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1292. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1293. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1294. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337988` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1295. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:337988` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1296. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1297. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1298. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1299. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1300. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1301. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1302. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338645` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1303. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338645` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1304. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1305. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1306. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338890` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1307. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338890` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1308. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338922` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1309. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338922` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1310. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338962` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1311. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:338962` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1312. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339175` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1313. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339175` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1314. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339388` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1315. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339388` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1316. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339771` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1317. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:339771` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1318. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340154` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1319. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340154` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1320. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340537` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1321. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340537` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1322. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340920` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1323. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:340920` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1324. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:341303` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1325. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:341303` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1326. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:341686` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1327. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:341686` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1328. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342069` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1329. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342069` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1330. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1331. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1332. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1333. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1334. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342657` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1335. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342657` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1336. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342688` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1337. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342688` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1338. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1339. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:342900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1340. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343112` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1341. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343112` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1342. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343326` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1343. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343326` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1344. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343539` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1345. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343539` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1346. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343762` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1347. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343762` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1348. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1349. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:343976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1350. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344189` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1351. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344189` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1352. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344221` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1353. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344221` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1354. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344433` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1355. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344433` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1356. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344471` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1357. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344471` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1358. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1359. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1360. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344714` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1361. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344714` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1362. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344927` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1363. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344927` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1364. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344955` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1365. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344955` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1366. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1367. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:344986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1368. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345173` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1369. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345173` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1370. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345360` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1371. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345360` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1372. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345572` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1373. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345572` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1374. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1375. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1376. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345661` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1377. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345661` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1378. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345693` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1379. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345693` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1380. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345906` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1381. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:345906` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1382. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346119` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1383. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346119` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1384. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346332` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1385. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346332` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1386. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346490` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1387. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346490` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1388. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346648` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1389. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:346648` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1390. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347011` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1391. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347011` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1392. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347223` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1393. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347223` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1394. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347436` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1395. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347436` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1396. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347647` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1397. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347647` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1398. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347679` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1399. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347679` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1400. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347866` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1401. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:347866` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1402. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348079` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1403. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348079` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1404. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348136` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1405. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348136` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1406. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348364` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1407. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348364` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1408. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348576` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1409. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348576` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1410. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348629` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1411. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348629` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1412. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348842` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1413. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348842` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1414. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348875` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1415. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348875` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1416. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348951` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1417. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:348951` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1418. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349164` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1419. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349164` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1420. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349376` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1421. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349376` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1422. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349898` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1423. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349898` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1424. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1425. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1426. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349987` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1427. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:349987` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1428. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1429. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1430. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1431. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1432. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1433. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1434. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350839` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1435. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350839` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1436. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350869` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1437. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:350869` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1438. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351082` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1439. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351082` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1440. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351120` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1441. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351120` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1442. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351338` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1443. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351338` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1444. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351368` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1445. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351368` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1446. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351556` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1447. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351556` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1448. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351596` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1449. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351596` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1450. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351640` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1451. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351640` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1452. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351853` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1453. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:351853` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1454. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:352008` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1455. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:352008` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1456. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353002` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1457. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353002` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1458. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353215` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1459. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353215` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1460. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353281` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1461. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353281` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1462. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1463. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1464. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353387` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1465. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353387` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1466. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353420` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1467. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353420` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1468. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1469. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1470. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353665` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1471. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353665` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1472. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353878` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1473. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353878` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1474. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353911` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1475. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:353911` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1476. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354123` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1477. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354123` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1478. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354335` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1479. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354335` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1480. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354547` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1481. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354547` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1482. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1483. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1484. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354971` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1485. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:354971` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1486. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355183` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1487. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355183` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1488. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355213` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1489. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355213` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1490. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355426` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1491. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355426` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1492. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1493. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1494. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355717` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1495. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355717` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1496. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355774` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1497. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355774` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1498. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355996` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1499. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:355996` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1500. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356051` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1501. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356051` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1502. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356083` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1503. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356083` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1504. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356115` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1505. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356115` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1506. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356157` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1507. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356157` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1508. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356535` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1509. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356535` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1510. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356748` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1511. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356748` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1512. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356961` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1513. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:356961` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1514. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357174` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1515. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357174` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1516. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357387` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1517. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357387` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1518. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357600` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1519. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357600` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1520. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357813` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1521. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:357813` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1522. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358026` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1523. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358026` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1524. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358239` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1525. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358239` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1526. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1527. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1528. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358665` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1529. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358665` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1530. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358878` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1531. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358878` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1532. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1533. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1534. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1535. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:358972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1536. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359029` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1537. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359029` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1538. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1539. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1540. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1541. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1542. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359356` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1543. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359356` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1544. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359569` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1545. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359569` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1546. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1547. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1548. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1549. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1550. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359740` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1551. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359740` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1552. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359772` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1553. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359772` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1554. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359802` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1555. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359802` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1556. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359835` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1557. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359835` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1558. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359869` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1559. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359869` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1560. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1561. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1562. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359957` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1563. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359957` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1564. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359998` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1565. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:359998` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1566. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:360210` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1567. `release\pi-desk-0.1.0-win-x64\LICENSES.chromium.html:360210` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1568. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:298` — `native-range`
   - 源码：`<div class="o2-rstage"><img class="o2-rnow" src="${esc(F[F.length-1].src)}" alt=""><img class="o2-rimg" src="${esc(f.src)}" alt="${esc(f.cap)}"><i class="o2-rli`
   - 提示：→ 自定义 Slider（需单独建档）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1569. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:298` — `duplicate-implementation`
   - 源码：`<div class="o2-rstage"><img class="o2-rnow" src="${esc(F[F.length-1].src)}" alt=""><img class="o2-rimg" src="${esc(f.src)}" alt="${esc(f.cap)}"><i class="o2-rli`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1570. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:301` — `native-range`
   - 源码：`<div class="o2-rtrack">${F.map((x,k)=>`<i style="left:${F.length>1?(k/(F.length-1)*100).toFixed(2):0}%"></i>`).join('')}<input class="o2-rscrub" type="range" mi`
   - 提示：→ 自定义 Slider（需单独建档）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1571. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:301` — `duplicate-implementation`
   - 源码：`<div class="o2-rtrack">${F.map((x,k)=>`<i style="left:${F.length>1?(k/(F.length-1)*100).toFixed(2):0}%"></i>`).join('')}<input class="o2-rscrub" type="range" mi`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1572. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:474` — `duplicate-implementation`
   - 源码：`<label class="o2-msearch">${searchIcon}<input type="search" class="o2-msin" placeholder="Search members" aria-label="Search members" autocomplete="off" value="$`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1573. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:85` — `duplicate-implementation`
   - 源码：`<input id="f-search" type="search" placeholder="Search" aria-label="Search posts" autocomplete="off" data-testid="swarm-search">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1574. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:96` — `native-select`
   - 源码：`<span class="select"><select id="f-agent" aria-label="Filter by poster" title="Show posts by one member"><option value="">From anyone</option></select></span>`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1575. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:96` — `duplicate-implementation`
   - 源码：`<span class="select"><select id="f-agent" aria-label="Filter by poster" title="Show posts by one member"><option value="">From anyone</option></select></span>`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1576. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:97` — `native-select`
   - 源码：`<span class="select"><select id="f-mention" aria-label="Filter by recipient" title="Show posts that call on one member"><option value="">To anyone</option></sel`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1577. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:97` — `duplicate-implementation`
   - 源码：`<span class="select"><select id="f-mention" aria-label="Filter by recipient" title="Show posts that call on one member"><option value="">To anyone</option></sel`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1578. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:98` — `native-select`
   - 源码：`<span id="f-channel-wrap" class="select hidden"><select id="f-channel" aria-label="Filter by channel" title="Show posts in one channel" data-testid="swarm-chann`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1579. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:98` — `duplicate-implementation`
   - 源码：`<span id="f-channel-wrap" class="select hidden"><select id="f-channel" aria-label="Filter by channel" title="Show posts in one channel" data-testid="swarm-chann`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1580. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:101` — `native-checkbox`
   - 源码：`<input type="checkbox" id="f-autoscroll" checked><span class="switch-track" aria-hidden="true"></span><span>Follow</span>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1581. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:101` — `duplicate-implementation`
   - 源码：`<input type="checkbox" id="f-autoscroll" checked><span class="switch-track" aria-hidden="true"></span><span>Follow</span>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1582. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:134` — `native-range`
   - 源码：`<input id="replay-slider" class="slider" type="range" min="0" max="0" value="0" aria-label="Replay position" title="Scrub through board posts">`
   - 提示：→ 自定义 Slider（需单独建档）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1583. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:134` — `duplicate-implementation`
   - 源码：`<input id="replay-slider" class="slider" type="range" min="0" max="0" value="0" aria-label="Replay position" title="Scrub through board posts">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1584. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:145` — `native-checkbox`
   - 源码：`<input type="checkbox" id="g-hide-inactive" data-testid="swarm-graph-hide-inactive"><span class="switch-track" aria-hidden="true"></span><span>Hide inactive</sp`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1585. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:145` — `duplicate-implementation`
   - 源码：`<input type="checkbox" id="g-hide-inactive" data-testid="swarm-graph-hide-inactive"><span class="switch-track" aria-hidden="true"></span><span>Hide inactive</sp`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1586. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:148` — `native-checkbox`
   - 源码：`<input type="checkbox" id="g-all"><span class="switch-track" aria-hidden="true"></span><span>Expand @all</span>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1587. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:148` — `duplicate-implementation`
   - 源码：`<input type="checkbox" id="g-all"><span class="switch-track" aria-hidden="true"></span><span>Expand @all</span>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1588. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:150` — `native-select`
   - 源码：`<span class="select sm"><select id="replay-timing" aria-label="Replay pacing" title="Replay pacing">`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1589. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:150` — `duplicate-implementation`
   - 源码：`<span class="select sm"><select id="replay-timing" aria-label="Replay pacing" title="Replay pacing">`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1590. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:154` — `native-select`
   - 源码：`<span class="select sm"><select id="replay-speed" aria-label="Replay speed" title="Replay speed">`
   - 提示：→ form/select.md（自定义 Popover + WAI-ARIA）
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1591. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:154` — `duplicate-implementation`
   - 源码：`<span class="select sm"><select id="replay-speed" aria-label="Replay speed" title="Replay speed">`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1592. `release\win-unpacked\LICENSES.chromium.html:15` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1593. `release\win-unpacked\LICENSES.chromium.html:15` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1594. `release\win-unpacked\LICENSES.chromium.html:27` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1595. `release\win-unpacked\LICENSES.chromium.html:27` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1596. `release\win-unpacked\LICENSES.chromium.html:41` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1597. `release\win-unpacked\LICENSES.chromium.html:41` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1598. `release\win-unpacked\LICENSES.chromium.html:254` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1599. `release\win-unpacked\LICENSES.chromium.html:254` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1600. `release\win-unpacked\LICENSES.chromium.html:467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1601. `release\win-unpacked\LICENSES.chromium.html:467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1602. `release\win-unpacked\LICENSES.chromium.html:681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1603. `release\win-unpacked\LICENSES.chromium.html:681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1604. `release\win-unpacked\LICENSES.chromium.html:895` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1605. `release\win-unpacked\LICENSES.chromium.html:895` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1606. `release\win-unpacked\LICENSES.chromium.html:927` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1607. `release\win-unpacked\LICENSES.chromium.html:927` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1608. `release\win-unpacked\LICENSES.chromium.html:1140` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1609. `release\win-unpacked\LICENSES.chromium.html:1140` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1610. `release\win-unpacked\LICENSES.chromium.html:1353` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1611. `release\win-unpacked\LICENSES.chromium.html:1353` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1612. `release\win-unpacked\LICENSES.chromium.html:1566` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1613. `release\win-unpacked\LICENSES.chromium.html:1566` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1614. `release\win-unpacked\LICENSES.chromium.html:1778` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1615. `release\win-unpacked\LICENSES.chromium.html:1778` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1616. `release\win-unpacked\LICENSES.chromium.html:1810` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1617. `release\win-unpacked\LICENSES.chromium.html:1810` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1618. `release\win-unpacked\LICENSES.chromium.html:1958` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1619. `release\win-unpacked\LICENSES.chromium.html:1958` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1620. `release\win-unpacked\LICENSES.chromium.html:2001` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1621. `release\win-unpacked\LICENSES.chromium.html:2001` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1622. `release\win-unpacked\LICENSES.chromium.html:2214` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1623. `release\win-unpacked\LICENSES.chromium.html:2214` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1624. `release\win-unpacked\LICENSES.chromium.html:2427` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1625. `release\win-unpacked\LICENSES.chromium.html:2427` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1626. `release\win-unpacked\LICENSES.chromium.html:2640` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1627. `release\win-unpacked\LICENSES.chromium.html:2640` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1628. `release\win-unpacked\LICENSES.chromium.html:2853` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1629. `release\win-unpacked\LICENSES.chromium.html:2853` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1630. `release\win-unpacked\LICENSES.chromium.html:13312` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1631. `release\win-unpacked\LICENSES.chromium.html:13312` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1632. `release\win-unpacked\LICENSES.chromium.html:13525` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1633. `release\win-unpacked\LICENSES.chromium.html:13525` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1634. `release\win-unpacked\LICENSES.chromium.html:13753` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1635. `release\win-unpacked\LICENSES.chromium.html:13753` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1636. `release\win-unpacked\LICENSES.chromium.html:13966` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1637. `release\win-unpacked\LICENSES.chromium.html:13966` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1638. `release\win-unpacked\LICENSES.chromium.html:14179` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1639. `release\win-unpacked\LICENSES.chromium.html:14179` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1640. `release\win-unpacked\LICENSES.chromium.html:14392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1641. `release\win-unpacked\LICENSES.chromium.html:14392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1642. `release\win-unpacked\LICENSES.chromium.html:14605` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1643. `release\win-unpacked\LICENSES.chromium.html:14605` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1644. `release\win-unpacked\LICENSES.chromium.html:14818` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1645. `release\win-unpacked\LICENSES.chromium.html:14818` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1646. `release\win-unpacked\LICENSES.chromium.html:15031` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1647. `release\win-unpacked\LICENSES.chromium.html:15031` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1648. `release\win-unpacked\LICENSES.chromium.html:15244` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1649. `release\win-unpacked\LICENSES.chromium.html:15244` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1650. `release\win-unpacked\LICENSES.chromium.html:15457` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1651. `release\win-unpacked\LICENSES.chromium.html:15457` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1652. `release\win-unpacked\LICENSES.chromium.html:15481` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1653. `release\win-unpacked\LICENSES.chromium.html:15481` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1654. `release\win-unpacked\LICENSES.chromium.html:15694` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1655. `release\win-unpacked\LICENSES.chromium.html:15694` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1656. `release\win-unpacked\LICENSES.chromium.html:15907` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1657. `release\win-unpacked\LICENSES.chromium.html:15907` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1658. `release\win-unpacked\LICENSES.chromium.html:16120` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1659. `release\win-unpacked\LICENSES.chromium.html:16120` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1660. `release\win-unpacked\LICENSES.chromium.html:16333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1661. `release\win-unpacked\LICENSES.chromium.html:16333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1662. `release\win-unpacked\LICENSES.chromium.html:16546` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1663. `release\win-unpacked\LICENSES.chromium.html:16546` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1664. `release\win-unpacked\LICENSES.chromium.html:16759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1665. `release\win-unpacked\LICENSES.chromium.html:16759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1666. `release\win-unpacked\LICENSES.chromium.html:16972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1667. `release\win-unpacked\LICENSES.chromium.html:16972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1668. `release\win-unpacked\LICENSES.chromium.html:17185` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1669. `release\win-unpacked\LICENSES.chromium.html:17185` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1670. `release\win-unpacked\LICENSES.chromium.html:17398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1671. `release\win-unpacked\LICENSES.chromium.html:17398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1672. `release\win-unpacked\LICENSES.chromium.html:17611` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1673. `release\win-unpacked\LICENSES.chromium.html:17611` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1674. `release\win-unpacked\LICENSES.chromium.html:17824` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1675. `release\win-unpacked\LICENSES.chromium.html:17824` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1676. `release\win-unpacked\LICENSES.chromium.html:17856` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1677. `release\win-unpacked\LICENSES.chromium.html:17856` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1678. `release\win-unpacked\LICENSES.chromium.html:18069` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1679. `release\win-unpacked\LICENSES.chromium.html:18069` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1680. `release\win-unpacked\LICENSES.chromium.html:18282` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1681. `release\win-unpacked\LICENSES.chromium.html:18282` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1682. `release\win-unpacked\LICENSES.chromium.html:18495` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1683. `release\win-unpacked\LICENSES.chromium.html:18495` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1684. `release\win-unpacked\LICENSES.chromium.html:18707` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1685. `release\win-unpacked\LICENSES.chromium.html:18707` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1686. `release\win-unpacked\LICENSES.chromium.html:18729` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1687. `release\win-unpacked\LICENSES.chromium.html:18729` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1688. `release\win-unpacked\LICENSES.chromium.html:18765` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1689. `release\win-unpacked\LICENSES.chromium.html:18765` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1690. `release\win-unpacked\LICENSES.chromium.html:18952` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1691. `release\win-unpacked\LICENSES.chromium.html:18952` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1692. `release\win-unpacked\LICENSES.chromium.html:18985` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1693. `release\win-unpacked\LICENSES.chromium.html:18985` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1694. `release\win-unpacked\LICENSES.chromium.html:19198` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1695. `release\win-unpacked\LICENSES.chromium.html:19198` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1696. `release\win-unpacked\LICENSES.chromium.html:19411` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1697. `release\win-unpacked\LICENSES.chromium.html:19411` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1698. `release\win-unpacked\LICENSES.chromium.html:19624` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1699. `release\win-unpacked\LICENSES.chromium.html:19624` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1700. `release\win-unpacked\LICENSES.chromium.html:19837` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1701. `release\win-unpacked\LICENSES.chromium.html:19837` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1702. `release\win-unpacked\LICENSES.chromium.html:20050` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1703. `release\win-unpacked\LICENSES.chromium.html:20050` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1704. `release\win-unpacked\LICENSES.chromium.html:20263` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1705. `release\win-unpacked\LICENSES.chromium.html:20263` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1706. `release\win-unpacked\LICENSES.chromium.html:20476` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1707. `release\win-unpacked\LICENSES.chromium.html:20476` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1708. `release\win-unpacked\LICENSES.chromium.html:20689` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1709. `release\win-unpacked\LICENSES.chromium.html:20689` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1710. `release\win-unpacked\LICENSES.chromium.html:20858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1711. `release\win-unpacked\LICENSES.chromium.html:20858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1712. `release\win-unpacked\LICENSES.chromium.html:21071` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1713. `release\win-unpacked\LICENSES.chromium.html:21071` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1714. `release\win-unpacked\LICENSES.chromium.html:21111` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1715. `release\win-unpacked\LICENSES.chromium.html:21111` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1716. `release\win-unpacked\LICENSES.chromium.html:21323` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1717. `release\win-unpacked\LICENSES.chromium.html:21323` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1718. `release\win-unpacked\LICENSES.chromium.html:21362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1719. `release\win-unpacked\LICENSES.chromium.html:21362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1720. `release\win-unpacked\LICENSES.chromium.html:21575` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1721. `release\win-unpacked\LICENSES.chromium.html:21575` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1722. `release\win-unpacked\LICENSES.chromium.html:21788` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1723. `release\win-unpacked\LICENSES.chromium.html:21788` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1724. `release\win-unpacked\LICENSES.chromium.html:22000` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1725. `release\win-unpacked\LICENSES.chromium.html:22000` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1726. `release\win-unpacked\LICENSES.chromium.html:22213` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1727. `release\win-unpacked\LICENSES.chromium.html:22213` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1728. `release\win-unpacked\LICENSES.chromium.html:22426` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1729. `release\win-unpacked\LICENSES.chromium.html:22426` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1730. `release\win-unpacked\LICENSES.chromium.html:22799` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1731. `release\win-unpacked\LICENSES.chromium.html:22799` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1732. `release\win-unpacked\LICENSES.chromium.html:23011` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1733. `release\win-unpacked\LICENSES.chromium.html:23011` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1734. `release\win-unpacked\LICENSES.chromium.html:23048` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1735. `release\win-unpacked\LICENSES.chromium.html:23048` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1736. `release\win-unpacked\LICENSES.chromium.html:23060` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1737. `release\win-unpacked\LICENSES.chromium.html:23060` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1738. `release\win-unpacked\LICENSES.chromium.html:23273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1739. `release\win-unpacked\LICENSES.chromium.html:23273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1740. `release\win-unpacked\LICENSES.chromium.html:23485` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1741. `release\win-unpacked\LICENSES.chromium.html:23485` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1742. `release\win-unpacked\LICENSES.chromium.html:23697` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1743. `release\win-unpacked\LICENSES.chromium.html:23697` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1744. `release\win-unpacked\LICENSES.chromium.html:23909` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1745. `release\win-unpacked\LICENSES.chromium.html:23909` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1746. `release\win-unpacked\LICENSES.chromium.html:23945` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1747. `release\win-unpacked\LICENSES.chromium.html:23945` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1748. `release\win-unpacked\LICENSES.chromium.html:23980` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1749. `release\win-unpacked\LICENSES.chromium.html:23980` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1750. `release\win-unpacked\LICENSES.chromium.html:24229` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1751. `release\win-unpacked\LICENSES.chromium.html:24229` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1752. `release\win-unpacked\LICENSES.chromium.html:24478` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1753. `release\win-unpacked\LICENSES.chromium.html:24478` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1754. `release\win-unpacked\LICENSES.chromium.html:24516` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1755. `release\win-unpacked\LICENSES.chromium.html:24516` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1756. `release\win-unpacked\LICENSES.chromium.html:24546` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1757. `release\win-unpacked\LICENSES.chromium.html:24546` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1758. `release\win-unpacked\LICENSES.chromium.html:24759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1759. `release\win-unpacked\LICENSES.chromium.html:24759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1760. `release\win-unpacked\LICENSES.chromium.html:24831` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1761. `release\win-unpacked\LICENSES.chromium.html:24831` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1762. `release\win-unpacked\LICENSES.chromium.html:24903` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1763. `release\win-unpacked\LICENSES.chromium.html:24903` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1764. `release\win-unpacked\LICENSES.chromium.html:24935` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1765. `release\win-unpacked\LICENSES.chromium.html:24935` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1766. `release\win-unpacked\LICENSES.chromium.html:24967` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1767. `release\win-unpacked\LICENSES.chromium.html:24967` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1768. `release\win-unpacked\LICENSES.chromium.html:25003` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1769. `release\win-unpacked\LICENSES.chromium.html:25003` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1770. `release\win-unpacked\LICENSES.chromium.html:25085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1771. `release\win-unpacked\LICENSES.chromium.html:25085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1772. `release\win-unpacked\LICENSES.chromium.html:25117` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1773. `release\win-unpacked\LICENSES.chromium.html:25117` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1774. `release\win-unpacked\LICENSES.chromium.html:25148` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1775. `release\win-unpacked\LICENSES.chromium.html:25148` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1776. `release\win-unpacked\LICENSES.chromium.html:25359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1777. `release\win-unpacked\LICENSES.chromium.html:25359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1778. `release\win-unpacked\LICENSES.chromium.html:25617` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1779. `release\win-unpacked\LICENSES.chromium.html:25617` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1780. `release\win-unpacked\LICENSES.chromium.html:25829` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1781. `release\win-unpacked\LICENSES.chromium.html:25829` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1782. `release\win-unpacked\LICENSES.chromium.html:26167` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1783. `release\win-unpacked\LICENSES.chromium.html:26167` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1784. `release\win-unpacked\LICENSES.chromium.html:26379` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1785. `release\win-unpacked\LICENSES.chromium.html:26379` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1786. `release\win-unpacked\LICENSES.chromium.html:26417` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1787. `release\win-unpacked\LICENSES.chromium.html:26417` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1788. `release\win-unpacked\LICENSES.chromium.html:26841` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1789. `release\win-unpacked\LICENSES.chromium.html:26841` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1790. `release\win-unpacked\LICENSES.chromium.html:26874` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1791. `release\win-unpacked\LICENSES.chromium.html:26874` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1792. `release\win-unpacked\LICENSES.chromium.html:27087` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1793. `release\win-unpacked\LICENSES.chromium.html:27087` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1794. `release\win-unpacked\LICENSES.chromium.html:27111` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1795. `release\win-unpacked\LICENSES.chromium.html:27111` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1796. `release\win-unpacked\LICENSES.chromium.html:27149` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1797. `release\win-unpacked\LICENSES.chromium.html:27149` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1798. `release\win-unpacked\LICENSES.chromium.html:27186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1799. `release\win-unpacked\LICENSES.chromium.html:27186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1800. `release\win-unpacked\LICENSES.chromium.html:27437` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1801. `release\win-unpacked\LICENSES.chromium.html:27437` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1802. `release\win-unpacked\LICENSES.chromium.html:27467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1803. `release\win-unpacked\LICENSES.chromium.html:27467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1804. `release\win-unpacked\LICENSES.chromium.html:27679` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1805. `release\win-unpacked\LICENSES.chromium.html:27679` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1806. `release\win-unpacked\LICENSES.chromium.html:27711` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1807. `release\win-unpacked\LICENSES.chromium.html:27711` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1808. `release\win-unpacked\LICENSES.chromium.html:27743` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1809. `release\win-unpacked\LICENSES.chromium.html:27743` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1810. `release\win-unpacked\LICENSES.chromium.html:27955` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1811. `release\win-unpacked\LICENSES.chromium.html:27955` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1812. `release\win-unpacked\LICENSES.chromium.html:28168` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1813. `release\win-unpacked\LICENSES.chromium.html:28168` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1814. `release\win-unpacked\LICENSES.chromium.html:28381` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1815. `release\win-unpacked\LICENSES.chromium.html:28381` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1816. `release\win-unpacked\LICENSES.chromium.html:42590` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1817. `release\win-unpacked\LICENSES.chromium.html:42590` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1818. `release\win-unpacked\LICENSES.chromium.html:42802` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1819. `release\win-unpacked\LICENSES.chromium.html:42802` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1820. `release\win-unpacked\LICENSES.chromium.html:43016` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1821. `release\win-unpacked\LICENSES.chromium.html:43016` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1822. `release\win-unpacked\LICENSES.chromium.html:43338` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1823. `release\win-unpacked\LICENSES.chromium.html:43338` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1824. `release\win-unpacked\LICENSES.chromium.html:43551` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1825. `release\win-unpacked\LICENSES.chromium.html:43551` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1826. `release\win-unpacked\LICENSES.chromium.html:43764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1827. `release\win-unpacked\LICENSES.chromium.html:43764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1828. `release\win-unpacked\LICENSES.chromium.html:43977` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1829. `release\win-unpacked\LICENSES.chromium.html:43977` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1830. `release\win-unpacked\LICENSES.chromium.html:44190` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1831. `release\win-unpacked\LICENSES.chromium.html:44190` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1832. `release\win-unpacked\LICENSES.chromium.html:44403` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1833. `release\win-unpacked\LICENSES.chromium.html:44403` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1834. `release\win-unpacked\LICENSES.chromium.html:44616` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1835. `release\win-unpacked\LICENSES.chromium.html:44616` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1836. `release\win-unpacked\LICENSES.chromium.html:44829` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1837. `release\win-unpacked\LICENSES.chromium.html:44829` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1838. `release\win-unpacked\LICENSES.chromium.html:45042` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1839. `release\win-unpacked\LICENSES.chromium.html:45042` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1840. `release\win-unpacked\LICENSES.chromium.html:45255` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1841. `release\win-unpacked\LICENSES.chromium.html:45255` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1842. `release\win-unpacked\LICENSES.chromium.html:45468` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1843. `release\win-unpacked\LICENSES.chromium.html:45468` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1844. `release\win-unpacked\LICENSES.chromium.html:45681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1845. `release\win-unpacked\LICENSES.chromium.html:45681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1846. `release\win-unpacked\LICENSES.chromium.html:45894` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1847. `release\win-unpacked\LICENSES.chromium.html:45894` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1848. `release\win-unpacked\LICENSES.chromium.html:46107` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1849. `release\win-unpacked\LICENSES.chromium.html:46107` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1850. `release\win-unpacked\LICENSES.chromium.html:46320` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1851. `release\win-unpacked\LICENSES.chromium.html:46320` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1852. `release\win-unpacked\LICENSES.chromium.html:46533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1853. `release\win-unpacked\LICENSES.chromium.html:46533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1854. `release\win-unpacked\LICENSES.chromium.html:46746` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1855. `release\win-unpacked\LICENSES.chromium.html:46746` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1856. `release\win-unpacked\LICENSES.chromium.html:46959` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1857. `release\win-unpacked\LICENSES.chromium.html:46959` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1858. `release\win-unpacked\LICENSES.chromium.html:47172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1859. `release\win-unpacked\LICENSES.chromium.html:47172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1860. `release\win-unpacked\LICENSES.chromium.html:47385` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1861. `release\win-unpacked\LICENSES.chromium.html:47385` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1862. `release\win-unpacked\LICENSES.chromium.html:47598` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1863. `release\win-unpacked\LICENSES.chromium.html:47598` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1864. `release\win-unpacked\LICENSES.chromium.html:47811` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1865. `release\win-unpacked\LICENSES.chromium.html:47811` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1866. `release\win-unpacked\LICENSES.chromium.html:48024` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1867. `release\win-unpacked\LICENSES.chromium.html:48024` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1868. `release\win-unpacked\LICENSES.chromium.html:48237` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1869. `release\win-unpacked\LICENSES.chromium.html:48237` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1870. `release\win-unpacked\LICENSES.chromium.html:48450` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1871. `release\win-unpacked\LICENSES.chromium.html:48450` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1872. `release\win-unpacked\LICENSES.chromium.html:48472` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1873. `release\win-unpacked\LICENSES.chromium.html:48472` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1874. `release\win-unpacked\LICENSES.chromium.html:62010` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1875. `release\win-unpacked\LICENSES.chromium.html:62010` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1876. `release\win-unpacked\LICENSES.chromium.html:62222` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1877. `release\win-unpacked\LICENSES.chromium.html:62222` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1878. `release\win-unpacked\LICENSES.chromium.html:62253` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1879. `release\win-unpacked\LICENSES.chromium.html:62253` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1880. `release\win-unpacked\LICENSES.chromium.html:62441` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1881. `release\win-unpacked\LICENSES.chromium.html:62441` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1882. `release\win-unpacked\LICENSES.chromium.html:62682` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1883. `release\win-unpacked\LICENSES.chromium.html:62682` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1884. `release\win-unpacked\LICENSES.chromium.html:62720` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1885. `release\win-unpacked\LICENSES.chromium.html:62720` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1886. `release\win-unpacked\LICENSES.chromium.html:62933` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1887. `release\win-unpacked\LICENSES.chromium.html:62933` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1888. `release\win-unpacked\LICENSES.chromium.html:63146` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1889. `release\win-unpacked\LICENSES.chromium.html:63146` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1890. `release\win-unpacked\LICENSES.chromium.html:63185` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1891. `release\win-unpacked\LICENSES.chromium.html:63185` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1892. `release\win-unpacked\LICENSES.chromium.html:63398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1893. `release\win-unpacked\LICENSES.chromium.html:63398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1894. `release\win-unpacked\LICENSES.chromium.html:63611` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1895. `release\win-unpacked\LICENSES.chromium.html:63611` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1896. `release\win-unpacked\LICENSES.chromium.html:63824` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1897. `release\win-unpacked\LICENSES.chromium.html:63824` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1898. `release\win-unpacked\LICENSES.chromium.html:64036` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1899. `release\win-unpacked\LICENSES.chromium.html:64036` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1900. `release\win-unpacked\LICENSES.chromium.html:64249` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1901. `release\win-unpacked\LICENSES.chromium.html:64249` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1902. `release\win-unpacked\LICENSES.chromium.html:64462` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1903. `release\win-unpacked\LICENSES.chromium.html:64462` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1904. `release\win-unpacked\LICENSES.chromium.html:64675` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1905. `release\win-unpacked\LICENSES.chromium.html:64675` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1906. `release\win-unpacked\LICENSES.chromium.html:64862` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1907. `release\win-unpacked\LICENSES.chromium.html:64862` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1908. `release\win-unpacked\LICENSES.chromium.html:65049` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1909. `release\win-unpacked\LICENSES.chromium.html:65049` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1910. `release\win-unpacked\LICENSES.chromium.html:65236` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1911. `release\win-unpacked\LICENSES.chromium.html:65236` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1912. `release\win-unpacked\LICENSES.chromium.html:65260` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1913. `release\win-unpacked\LICENSES.chromium.html:65260` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1914. `release\win-unpacked\LICENSES.chromium.html:65598` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1915. `release\win-unpacked\LICENSES.chromium.html:65598` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1916. `release\win-unpacked\LICENSES.chromium.html:65936` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1917. `release\win-unpacked\LICENSES.chromium.html:65936` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1918. `release\win-unpacked\LICENSES.chromium.html:66149` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1919. `release\win-unpacked\LICENSES.chromium.html:66149` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1920. `release\win-unpacked\LICENSES.chromium.html:66362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1921. `release\win-unpacked\LICENSES.chromium.html:66362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1922. `release\win-unpacked\LICENSES.chromium.html:66575` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1923. `release\win-unpacked\LICENSES.chromium.html:66575` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1924. `release\win-unpacked\LICENSES.chromium.html:66609` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1925. `release\win-unpacked\LICENSES.chromium.html:66609` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1926. `release\win-unpacked\LICENSES.chromium.html:66830` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1927. `release\win-unpacked\LICENSES.chromium.html:66830` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1928. `release\win-unpacked\LICENSES.chromium.html:66868` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1929. `release\win-unpacked\LICENSES.chromium.html:66868` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1930. `release\win-unpacked\LICENSES.chromium.html:66900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1931. `release\win-unpacked\LICENSES.chromium.html:66900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1932. `release\win-unpacked\LICENSES.chromium.html:66938` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1933. `release\win-unpacked\LICENSES.chromium.html:66938` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1934. `release\win-unpacked\LICENSES.chromium.html:66968` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1935. `release\win-unpacked\LICENSES.chromium.html:66968` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1936. `release\win-unpacked\LICENSES.chromium.html:67180` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1937. `release\win-unpacked\LICENSES.chromium.html:67180` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1938. `release\win-unpacked\LICENSES.chromium.html:67392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1939. `release\win-unpacked\LICENSES.chromium.html:67392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1940. `release\win-unpacked\LICENSES.chromium.html:67604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1941. `release\win-unpacked\LICENSES.chromium.html:67604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1942. `release\win-unpacked\LICENSES.chromium.html:68216` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1943. `release\win-unpacked\LICENSES.chromium.html:68216` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1944. `release\win-unpacked\LICENSES.chromium.html:68428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1945. `release\win-unpacked\LICENSES.chromium.html:68428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1946. `release\win-unpacked\LICENSES.chromium.html:68641` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1947. `release\win-unpacked\LICENSES.chromium.html:68641` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1948. `release\win-unpacked\LICENSES.chromium.html:68749` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1949. `release\win-unpacked\LICENSES.chromium.html:68749` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1950. `release\win-unpacked\LICENSES.chromium.html:69003` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1951. `release\win-unpacked\LICENSES.chromium.html:69003` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1952. `release\win-unpacked\LICENSES.chromium.html:69216` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1953. `release\win-unpacked\LICENSES.chromium.html:69216` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1954. `release\win-unpacked\LICENSES.chromium.html:69429` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1955. `release\win-unpacked\LICENSES.chromium.html:69429` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1956. `release\win-unpacked\LICENSES.chromium.html:69823` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1957. `release\win-unpacked\LICENSES.chromium.html:69823` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1958. `release\win-unpacked\LICENSES.chromium.html:69893` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1959. `release\win-unpacked\LICENSES.chromium.html:69893` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1960. `release\win-unpacked\LICENSES.chromium.html:70277` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1961. `release\win-unpacked\LICENSES.chromium.html:70277` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1962. `release\win-unpacked\LICENSES.chromium.html:70489` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1963. `release\win-unpacked\LICENSES.chromium.html:70489` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1964. `release\win-unpacked\LICENSES.chromium.html:70849` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1965. `release\win-unpacked\LICENSES.chromium.html:70849` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1966. `release\win-unpacked\LICENSES.chromium.html:71062` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1967. `release\win-unpacked\LICENSES.chromium.html:71062` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1968. `release\win-unpacked\LICENSES.chromium.html:71275` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1969. `release\win-unpacked\LICENSES.chromium.html:71275` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1970. `release\win-unpacked\LICENSES.chromium.html:71488` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1971. `release\win-unpacked\LICENSES.chromium.html:71488` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1972. `release\win-unpacked\LICENSES.chromium.html:71701` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1973. `release\win-unpacked\LICENSES.chromium.html:71701` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1974. `release\win-unpacked\LICENSES.chromium.html:71913` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1975. `release\win-unpacked\LICENSES.chromium.html:71913` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1976. `release\win-unpacked\LICENSES.chromium.html:72126` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1977. `release\win-unpacked\LICENSES.chromium.html:72126` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1978. `release\win-unpacked\LICENSES.chromium.html:72151` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1979. `release\win-unpacked\LICENSES.chromium.html:72151` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1980. `release\win-unpacked\LICENSES.chromium.html:72364` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1981. `release\win-unpacked\LICENSES.chromium.html:72364` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1982. `release\win-unpacked\LICENSES.chromium.html:72396` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1983. `release\win-unpacked\LICENSES.chromium.html:72396` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1984. `release\win-unpacked\LICENSES.chromium.html:72609` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1985. `release\win-unpacked\LICENSES.chromium.html:72609` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1986. `release\win-unpacked\LICENSES.chromium.html:72639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1987. `release\win-unpacked\LICENSES.chromium.html:72639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1988. `release\win-unpacked\LICENSES.chromium.html:72677` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1989. `release\win-unpacked\LICENSES.chromium.html:72677` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1990. `release\win-unpacked\LICENSES.chromium.html:72865` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1991. `release\win-unpacked\LICENSES.chromium.html:72865` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1992. `release\win-unpacked\LICENSES.chromium.html:86654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1993. `release\win-unpacked\LICENSES.chromium.html:86654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1994. `release\win-unpacked\LICENSES.chromium.html:86867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1995. `release\win-unpacked\LICENSES.chromium.html:86867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1996. `release\win-unpacked\LICENSES.chromium.html:86899` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1997. `release\win-unpacked\LICENSES.chromium.html:86899` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1998. `release\win-unpacked\LICENSES.chromium.html:87904` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
1999. `release\win-unpacked\LICENSES.chromium.html:87904` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2000. `release\win-unpacked\LICENSES.chromium.html:87940` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2001. `release\win-unpacked\LICENSES.chromium.html:87940` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2002. `release\win-unpacked\LICENSES.chromium.html:87966` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2003. `release\win-unpacked\LICENSES.chromium.html:87966` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2004. `release\win-unpacked\LICENSES.chromium.html:87995` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2005. `release\win-unpacked\LICENSES.chromium.html:87995` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2006. `release\win-unpacked\LICENSES.chromium.html:88208` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2007. `release\win-unpacked\LICENSES.chromium.html:88208` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2008. `release\win-unpacked\LICENSES.chromium.html:88421` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2009. `release\win-unpacked\LICENSES.chromium.html:88421` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2010. `release\win-unpacked\LICENSES.chromium.html:88634` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2011. `release\win-unpacked\LICENSES.chromium.html:88634` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2012. `release\win-unpacked\LICENSES.chromium.html:88847` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2013. `release\win-unpacked\LICENSES.chromium.html:88847` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2014. `release\win-unpacked\LICENSES.chromium.html:89060` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2015. `release\win-unpacked\LICENSES.chromium.html:89060` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2016. `release\win-unpacked\LICENSES.chromium.html:89273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2017. `release\win-unpacked\LICENSES.chromium.html:89273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2018. `release\win-unpacked\LICENSES.chromium.html:89486` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2019. `release\win-unpacked\LICENSES.chromium.html:89486` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2020. `release\win-unpacked\LICENSES.chromium.html:89699` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2021. `release\win-unpacked\LICENSES.chromium.html:89699` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2022. `release\win-unpacked\LICENSES.chromium.html:91162` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2023. `release\win-unpacked\LICENSES.chromium.html:91162` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2024. `release\win-unpacked\LICENSES.chromium.html:91375` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2025. `release\win-unpacked\LICENSES.chromium.html:91375` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2026. `release\win-unpacked\LICENSES.chromium.html:91588` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2027. `release\win-unpacked\LICENSES.chromium.html:91588` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2028. `release\win-unpacked\LICENSES.chromium.html:93654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2029. `release\win-unpacked\LICENSES.chromium.html:93654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2030. `release\win-unpacked\LICENSES.chromium.html:93867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2031. `release\win-unpacked\LICENSES.chromium.html:93867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2032. `release\win-unpacked\LICENSES.chromium.html:93924` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2033. `release\win-unpacked\LICENSES.chromium.html:93924` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2034. `release\win-unpacked\LICENSES.chromium.html:93964` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2035. `release\win-unpacked\LICENSES.chromium.html:93964` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2036. `release\win-unpacked\LICENSES.chromium.html:94177` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2037. `release\win-unpacked\LICENSES.chromium.html:94177` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2038. `release\win-unpacked\LICENSES.chromium.html:94389` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2039. `release\win-unpacked\LICENSES.chromium.html:94389` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2040. `release\win-unpacked\LICENSES.chromium.html:94422` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2041. `release\win-unpacked\LICENSES.chromium.html:94422` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2042. `release\win-unpacked\LICENSES.chromium.html:94451` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2043. `release\win-unpacked\LICENSES.chromium.html:94451` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2044. `release\win-unpacked\LICENSES.chromium.html:94529` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2045. `release\win-unpacked\LICENSES.chromium.html:94529` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2046. `release\win-unpacked\LICENSES.chromium.html:94740` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2047. `release\win-unpacked\LICENSES.chromium.html:94740` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2048. `release\win-unpacked\LICENSES.chromium.html:94763` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2049. `release\win-unpacked\LICENSES.chromium.html:94763` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2050. `release\win-unpacked\LICENSES.chromium.html:94976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2051. `release\win-unpacked\LICENSES.chromium.html:94976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2052. `release\win-unpacked\LICENSES.chromium.html:95189` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2053. `release\win-unpacked\LICENSES.chromium.html:95189` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2054. `release\win-unpacked\LICENSES.chromium.html:95402` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2055. `release\win-unpacked\LICENSES.chromium.html:95402` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2056. `release\win-unpacked\LICENSES.chromium.html:95582` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2057. `release\win-unpacked\LICENSES.chromium.html:95582` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2058. `release\win-unpacked\LICENSES.chromium.html:95762` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2059. `release\win-unpacked\LICENSES.chromium.html:95762` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2060. `release\win-unpacked\LICENSES.chromium.html:95796` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2061. `release\win-unpacked\LICENSES.chromium.html:95796` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2062. `release\win-unpacked\LICENSES.chromium.html:96008` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2063. `release\win-unpacked\LICENSES.chromium.html:96008` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2064. `release\win-unpacked\LICENSES.chromium.html:96221` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2065. `release\win-unpacked\LICENSES.chromium.html:96221` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2066. `release\win-unpacked\LICENSES.chromium.html:96434` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2067. `release\win-unpacked\LICENSES.chromium.html:96434` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2068. `release\win-unpacked\LICENSES.chromium.html:96455` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2069. `release\win-unpacked\LICENSES.chromium.html:96455` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2070. `release\win-unpacked\LICENSES.chromium.html:96668` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2071. `release\win-unpacked\LICENSES.chromium.html:96668` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2072. `release\win-unpacked\LICENSES.chromium.html:109835` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2073. `release\win-unpacked\LICENSES.chromium.html:109835` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2074. `release\win-unpacked\LICENSES.chromium.html:123946` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2075. `release\win-unpacked\LICENSES.chromium.html:123946` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2076. `release\win-unpacked\LICENSES.chromium.html:124104` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2077. `release\win-unpacked\LICENSES.chromium.html:124104` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2078. `release\win-unpacked\LICENSES.chromium.html:124123` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2079. `release\win-unpacked\LICENSES.chromium.html:124123` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2080. `release\win-unpacked\LICENSES.chromium.html:124139` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2081. `release\win-unpacked\LICENSES.chromium.html:124139` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2082. `release\win-unpacked\LICENSES.chromium.html:124351` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2083. `release\win-unpacked\LICENSES.chromium.html:124351` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2084. `release\win-unpacked\LICENSES.chromium.html:124563` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2085. `release\win-unpacked\LICENSES.chromium.html:124563` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2086. `release\win-unpacked\LICENSES.chromium.html:125085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2087. `release\win-unpacked\LICENSES.chromium.html:125085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2088. `release\win-unpacked\LICENSES.chromium.html:125124` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2089. `release\win-unpacked\LICENSES.chromium.html:125124` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2090. `release\win-unpacked\LICENSES.chromium.html:125311` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2091. `release\win-unpacked\LICENSES.chromium.html:125311` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2092. `release\win-unpacked\LICENSES.chromium.html:125523` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2093. `release\win-unpacked\LICENSES.chromium.html:125523` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2094. `release\win-unpacked\LICENSES.chromium.html:125560` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2095. `release\win-unpacked\LICENSES.chromium.html:125560` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2096. `release\win-unpacked\LICENSES.chromium.html:125771` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2097. `release\win-unpacked\LICENSES.chromium.html:125771` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2098. `release\win-unpacked\LICENSES.chromium.html:125983` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2099. `release\win-unpacked\LICENSES.chromium.html:125983` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2100. `release\win-unpacked\LICENSES.chromium.html:126022` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2101. `release\win-unpacked\LICENSES.chromium.html:126022` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2102. `release\win-unpacked\LICENSES.chromium.html:126234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2103. `release\win-unpacked\LICENSES.chromium.html:126234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2104. `release\win-unpacked\LICENSES.chromium.html:141521` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2105. `release\win-unpacked\LICENSES.chromium.html:141521` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2106. `release\win-unpacked\LICENSES.chromium.html:141552` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2107. `release\win-unpacked\LICENSES.chromium.html:141552` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2108. `release\win-unpacked\LICENSES.chromium.html:141765` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2109. `release\win-unpacked\LICENSES.chromium.html:141765` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2110. `release\win-unpacked\LICENSES.chromium.html:141978` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2111. `release\win-unpacked\LICENSES.chromium.html:141978` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2112. `release\win-unpacked\LICENSES.chromium.html:142190` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2113. `release\win-unpacked\LICENSES.chromium.html:142190` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2114. `release\win-unpacked\LICENSES.chromium.html:142206` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2115. `release\win-unpacked\LICENSES.chromium.html:142206` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2116. `release\win-unpacked\LICENSES.chromium.html:142419` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2117. `release\win-unpacked\LICENSES.chromium.html:142419` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2118. `release\win-unpacked\LICENSES.chromium.html:143040` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2119. `release\win-unpacked\LICENSES.chromium.html:143040` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2120. `release\win-unpacked\LICENSES.chromium.html:143541` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2121. `release\win-unpacked\LICENSES.chromium.html:143541` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2122. `release\win-unpacked\LICENSES.chromium.html:143754` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2123. `release\win-unpacked\LICENSES.chromium.html:143754` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2124. `release\win-unpacked\LICENSES.chromium.html:143967` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2125. `release\win-unpacked\LICENSES.chromium.html:143967` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2126. `release\win-unpacked\LICENSES.chromium.html:144020` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2127. `release\win-unpacked\LICENSES.chromium.html:144020` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2128. `release\win-unpacked\LICENSES.chromium.html:144053` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2129. `release\win-unpacked\LICENSES.chromium.html:144053` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2130. `release\win-unpacked\LICENSES.chromium.html:144265` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2131. `release\win-unpacked\LICENSES.chromium.html:144265` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2132. `release\win-unpacked\LICENSES.chromium.html:144296` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2133. `release\win-unpacked\LICENSES.chromium.html:144296` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2134. `release\win-unpacked\LICENSES.chromium.html:144328` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2135. `release\win-unpacked\LICENSES.chromium.html:144328` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2136. `release\win-unpacked\LICENSES.chromium.html:144360` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2137. `release\win-unpacked\LICENSES.chromium.html:144360` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2138. `release\win-unpacked\LICENSES.chromium.html:144572` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2139. `release\win-unpacked\LICENSES.chromium.html:144572` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2140. `release\win-unpacked\LICENSES.chromium.html:144784` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2141. `release\win-unpacked\LICENSES.chromium.html:144784` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2142. `release\win-unpacked\LICENSES.chromium.html:144995` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2143. `release\win-unpacked\LICENSES.chromium.html:144995` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2144. `release\win-unpacked\LICENSES.chromium.html:145021` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2145. `release\win-unpacked\LICENSES.chromium.html:145021` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2146. `release\win-unpacked\LICENSES.chromium.html:145502` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2147. `release\win-unpacked\LICENSES.chromium.html:145502` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2148. `release\win-unpacked\LICENSES.chromium.html:147584` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2149. `release\win-unpacked\LICENSES.chromium.html:147584` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2150. `release\win-unpacked\LICENSES.chromium.html:150286` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2151. `release\win-unpacked\LICENSES.chromium.html:150286` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2152. `release\win-unpacked\LICENSES.chromium.html:150347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2153. `release\win-unpacked\LICENSES.chromium.html:150347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2154. `release\win-unpacked\LICENSES.chromium.html:150554` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2155. `release\win-unpacked\LICENSES.chromium.html:150554` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2156. `release\win-unpacked\LICENSES.chromium.html:150766` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2157. `release\win-unpacked\LICENSES.chromium.html:150766` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2158. `release\win-unpacked\LICENSES.chromium.html:151345` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2159. `release\win-unpacked\LICENSES.chromium.html:151345` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2160. `release\win-unpacked\LICENSES.chromium.html:151402` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2161. `release\win-unpacked\LICENSES.chromium.html:151402` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2162. `release\win-unpacked\LICENSES.chromium.html:151459` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2163. `release\win-unpacked\LICENSES.chromium.html:151459` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2164. `release\win-unpacked\LICENSES.chromium.html:151516` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2165. `release\win-unpacked\LICENSES.chromium.html:151516` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2166. `release\win-unpacked\LICENSES.chromium.html:151573` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2167. `release\win-unpacked\LICENSES.chromium.html:151573` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2168. `release\win-unpacked\LICENSES.chromium.html:151630` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2169. `release\win-unpacked\LICENSES.chromium.html:151630` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2170. `release\win-unpacked\LICENSES.chromium.html:151687` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2171. `release\win-unpacked\LICENSES.chromium.html:151687` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2172. `release\win-unpacked\LICENSES.chromium.html:151744` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2173. `release\win-unpacked\LICENSES.chromium.html:151744` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2174. `release\win-unpacked\LICENSES.chromium.html:151801` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2175. `release\win-unpacked\LICENSES.chromium.html:151801` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2176. `release\win-unpacked\LICENSES.chromium.html:151858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2177. `release\win-unpacked\LICENSES.chromium.html:151858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2178. `release\win-unpacked\LICENSES.chromium.html:151915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2179. `release\win-unpacked\LICENSES.chromium.html:151915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2180. `release\win-unpacked\LICENSES.chromium.html:151972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2181. `release\win-unpacked\LICENSES.chromium.html:151972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2182. `release\win-unpacked\LICENSES.chromium.html:152029` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2183. `release\win-unpacked\LICENSES.chromium.html:152029` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2184. `release\win-unpacked\LICENSES.chromium.html:152086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2185. `release\win-unpacked\LICENSES.chromium.html:152086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2186. `release\win-unpacked\LICENSES.chromium.html:152143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2187. `release\win-unpacked\LICENSES.chromium.html:152143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2188. `release\win-unpacked\LICENSES.chromium.html:152200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2189. `release\win-unpacked\LICENSES.chromium.html:152200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2190. `release\win-unpacked\LICENSES.chromium.html:152257` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2191. `release\win-unpacked\LICENSES.chromium.html:152257` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2192. `release\win-unpacked\LICENSES.chromium.html:152314` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2193. `release\win-unpacked\LICENSES.chromium.html:152314` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2194. `release\win-unpacked\LICENSES.chromium.html:152371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2195. `release\win-unpacked\LICENSES.chromium.html:152371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2196. `release\win-unpacked\LICENSES.chromium.html:152428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2197. `release\win-unpacked\LICENSES.chromium.html:152428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2198. `release\win-unpacked\LICENSES.chromium.html:152485` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2199. `release\win-unpacked\LICENSES.chromium.html:152485` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2200. `release\win-unpacked\LICENSES.chromium.html:152542` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2201. `release\win-unpacked\LICENSES.chromium.html:152542` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2202. `release\win-unpacked\LICENSES.chromium.html:152599` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2203. `release\win-unpacked\LICENSES.chromium.html:152599` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2204. `release\win-unpacked\LICENSES.chromium.html:152690` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2205. `release\win-unpacked\LICENSES.chromium.html:152690` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2206. `release\win-unpacked\LICENSES.chromium.html:152725` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2207. `release\win-unpacked\LICENSES.chromium.html:152725` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2208. `release\win-unpacked\LICENSES.chromium.html:152913` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2209. `release\win-unpacked\LICENSES.chromium.html:152913` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2210. `release\win-unpacked\LICENSES.chromium.html:153124` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2211. `release\win-unpacked\LICENSES.chromium.html:153124` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2212. `release\win-unpacked\LICENSES.chromium.html:153337` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2213. `release\win-unpacked\LICENSES.chromium.html:153337` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2214. `release\win-unpacked\LICENSES.chromium.html:153362` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2215. `release\win-unpacked\LICENSES.chromium.html:153362` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2216. `release\win-unpacked\LICENSES.chromium.html:153440` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2217. `release\win-unpacked\LICENSES.chromium.html:153440` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2218. `release\win-unpacked\LICENSES.chromium.html:153652` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2219. `release\win-unpacked\LICENSES.chromium.html:153652` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2220. `release\win-unpacked\LICENSES.chromium.html:153865` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2221. `release\win-unpacked\LICENSES.chromium.html:153865` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2222. `release\win-unpacked\LICENSES.chromium.html:154078` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2223. `release\win-unpacked\LICENSES.chromium.html:154078` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2224. `release\win-unpacked\LICENSES.chromium.html:154291` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2225. `release\win-unpacked\LICENSES.chromium.html:154291` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2226. `release\win-unpacked\LICENSES.chromium.html:154504` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2227. `release\win-unpacked\LICENSES.chromium.html:154504` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2228. `release\win-unpacked\LICENSES.chromium.html:154717` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2229. `release\win-unpacked\LICENSES.chromium.html:154717` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2230. `release\win-unpacked\LICENSES.chromium.html:154930` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2231. `release\win-unpacked\LICENSES.chromium.html:154930` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2232. `release\win-unpacked\LICENSES.chromium.html:155143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2233. `release\win-unpacked\LICENSES.chromium.html:155143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2234. `release\win-unpacked\LICENSES.chromium.html:155181` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2235. `release\win-unpacked\LICENSES.chromium.html:155181` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2236. `release\win-unpacked\LICENSES.chromium.html:155219` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2237. `release\win-unpacked\LICENSES.chromium.html:155219` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2238. `release\win-unpacked\LICENSES.chromium.html:155406` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2239. `release\win-unpacked\LICENSES.chromium.html:155406` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2240. `release\win-unpacked\LICENSES.chromium.html:155450` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2241. `release\win-unpacked\LICENSES.chromium.html:155450` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2242. `release\win-unpacked\LICENSES.chromium.html:155663` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2243. `release\win-unpacked\LICENSES.chromium.html:155663` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2244. `release\win-unpacked\LICENSES.chromium.html:155876` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2245. `release\win-unpacked\LICENSES.chromium.html:155876` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2246. `release\win-unpacked\LICENSES.chromium.html:155914` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2247. `release\win-unpacked\LICENSES.chromium.html:155914` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2248. `release\win-unpacked\LICENSES.chromium.html:155960` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2249. `release\win-unpacked\LICENSES.chromium.html:155960` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2250. `release\win-unpacked\LICENSES.chromium.html:156172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2251. `release\win-unpacked\LICENSES.chromium.html:156172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2252. `release\win-unpacked\LICENSES.chromium.html:156359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2253. `release\win-unpacked\LICENSES.chromium.html:156359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2254. `release\win-unpacked\LICENSES.chromium.html:156416` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2255. `release\win-unpacked\LICENSES.chromium.html:156416` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2256. `release\win-unpacked\LICENSES.chromium.html:156629` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2257. `release\win-unpacked\LICENSES.chromium.html:156629` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2258. `release\win-unpacked\LICENSES.chromium.html:156842` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2259. `release\win-unpacked\LICENSES.chromium.html:156842` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2260. `release\win-unpacked\LICENSES.chromium.html:156880` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2261. `release\win-unpacked\LICENSES.chromium.html:156880` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2262. `release\win-unpacked\LICENSES.chromium.html:157162` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2263. `release\win-unpacked\LICENSES.chromium.html:157162` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2264. `release\win-unpacked\LICENSES.chromium.html:157204` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2265. `release\win-unpacked\LICENSES.chromium.html:157204` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2266. `release\win-unpacked\LICENSES.chromium.html:157251` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2267. `release\win-unpacked\LICENSES.chromium.html:157251` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2268. `release\win-unpacked\LICENSES.chromium.html:157283` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2269. `release\win-unpacked\LICENSES.chromium.html:157283` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2270. `release\win-unpacked\LICENSES.chromium.html:157317` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2271. `release\win-unpacked\LICENSES.chromium.html:157317` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2272. `release\win-unpacked\LICENSES.chromium.html:157383` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2273. `release\win-unpacked\LICENSES.chromium.html:157383` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2274. `release\win-unpacked\LICENSES.chromium.html:157596` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2275. `release\win-unpacked\LICENSES.chromium.html:157596` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2276. `release\win-unpacked\LICENSES.chromium.html:158257` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2277. `release\win-unpacked\LICENSES.chromium.html:158257` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2278. `release\win-unpacked\LICENSES.chromium.html:158295` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2279. `release\win-unpacked\LICENSES.chromium.html:158295` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2280. `release\win-unpacked\LICENSES.chromium.html:158333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2281. `release\win-unpacked\LICENSES.chromium.html:158333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2282. `release\win-unpacked\LICENSES.chromium.html:158371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2283. `release\win-unpacked\LICENSES.chromium.html:158371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2284. `release\win-unpacked\LICENSES.chromium.html:158409` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2285. `release\win-unpacked\LICENSES.chromium.html:158409` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2286. `release\win-unpacked\LICENSES.chromium.html:158468` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2287. `release\win-unpacked\LICENSES.chromium.html:158468` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2288. `release\win-unpacked\LICENSES.chromium.html:158681` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2289. `release\win-unpacked\LICENSES.chromium.html:158681` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2290. `release\win-unpacked\LICENSES.chromium.html:158894` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2291. `release\win-unpacked\LICENSES.chromium.html:158894` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2292. `release\win-unpacked\LICENSES.chromium.html:159107` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2293. `release\win-unpacked\LICENSES.chromium.html:159107` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2294. `release\win-unpacked\LICENSES.chromium.html:159320` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2295. `release\win-unpacked\LICENSES.chromium.html:159320` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2296. `release\win-unpacked\LICENSES.chromium.html:159533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2297. `release\win-unpacked\LICENSES.chromium.html:159533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2298. `release\win-unpacked\LICENSES.chromium.html:159746` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2299. `release\win-unpacked\LICENSES.chromium.html:159746` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2300. `release\win-unpacked\LICENSES.chromium.html:159959` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2301. `release\win-unpacked\LICENSES.chromium.html:159959` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2302. `release\win-unpacked\LICENSES.chromium.html:160172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2303. `release\win-unpacked\LICENSES.chromium.html:160172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2304. `release\win-unpacked\LICENSES.chromium.html:160384` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2305. `release\win-unpacked\LICENSES.chromium.html:160384` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2306. `release\win-unpacked\LICENSES.chromium.html:160597` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2307. `release\win-unpacked\LICENSES.chromium.html:160597` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2308. `release\win-unpacked\LICENSES.chromium.html:160810` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2309. `release\win-unpacked\LICENSES.chromium.html:160810` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2310. `release\win-unpacked\LICENSES.chromium.html:161023` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2311. `release\win-unpacked\LICENSES.chromium.html:161023` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2312. `release\win-unpacked\LICENSES.chromium.html:161236` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2313. `release\win-unpacked\LICENSES.chromium.html:161236` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2314. `release\win-unpacked\LICENSES.chromium.html:161449` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2315. `release\win-unpacked\LICENSES.chromium.html:161449` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2316. `release\win-unpacked\LICENSES.chromium.html:161662` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2317. `release\win-unpacked\LICENSES.chromium.html:161662` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2318. `release\win-unpacked\LICENSES.chromium.html:161875` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2319. `release\win-unpacked\LICENSES.chromium.html:161875` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2320. `release\win-unpacked\LICENSES.chromium.html:162088` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2321. `release\win-unpacked\LICENSES.chromium.html:162088` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2322. `release\win-unpacked\LICENSES.chromium.html:162301` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2323. `release\win-unpacked\LICENSES.chromium.html:162301` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2324. `release\win-unpacked\LICENSES.chromium.html:162514` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2325. `release\win-unpacked\LICENSES.chromium.html:162514` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2326. `release\win-unpacked\LICENSES.chromium.html:162727` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2327. `release\win-unpacked\LICENSES.chromium.html:162727` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2328. `release\win-unpacked\LICENSES.chromium.html:162940` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2329. `release\win-unpacked\LICENSES.chromium.html:162940` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2330. `release\win-unpacked\LICENSES.chromium.html:163153` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2331. `release\win-unpacked\LICENSES.chromium.html:163153` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2332. `release\win-unpacked\LICENSES.chromium.html:163191` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2333. `release\win-unpacked\LICENSES.chromium.html:163191` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2334. `release\win-unpacked\LICENSES.chromium.html:163229` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2335. `release\win-unpacked\LICENSES.chromium.html:163229` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2336. `release\win-unpacked\LICENSES.chromium.html:163442` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2337. `release\win-unpacked\LICENSES.chromium.html:163442` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2338. `release\win-unpacked\LICENSES.chromium.html:163972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2339. `release\win-unpacked\LICENSES.chromium.html:163972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2340. `release\win-unpacked\LICENSES.chromium.html:164159` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2341. `release\win-unpacked\LICENSES.chromium.html:164159` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2342. `release\win-unpacked\LICENSES.chromium.html:164481` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2343. `release\win-unpacked\LICENSES.chromium.html:164481` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2344. `release\win-unpacked\LICENSES.chromium.html:164803` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2345. `release\win-unpacked\LICENSES.chromium.html:164803` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2346. `release\win-unpacked\LICENSES.chromium.html:164834` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2347. `release\win-unpacked\LICENSES.chromium.html:164834` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2348. `release\win-unpacked\LICENSES.chromium.html:165047` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2349. `release\win-unpacked\LICENSES.chromium.html:165047` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2350. `release\win-unpacked\LICENSES.chromium.html:165085` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2351. `release\win-unpacked\LICENSES.chromium.html:165085` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2352. `release\win-unpacked\LICENSES.chromium.html:165125` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2353. `release\win-unpacked\LICENSES.chromium.html:165125` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2354. `release\win-unpacked\LICENSES.chromium.html:165372` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2355. `release\win-unpacked\LICENSES.chromium.html:165372` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2356. `release\win-unpacked\LICENSES.chromium.html:165641` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2357. `release\win-unpacked\LICENSES.chromium.html:165641` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2358. `release\win-unpacked\LICENSES.chromium.html:165854` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2359. `release\win-unpacked\LICENSES.chromium.html:165854` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2360. `release\win-unpacked\LICENSES.chromium.html:166375` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2361. `release\win-unpacked\LICENSES.chromium.html:166375` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2362. `release\win-unpacked\LICENSES.chromium.html:166421` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2363. `release\win-unpacked\LICENSES.chromium.html:166421` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2364. `release\win-unpacked\LICENSES.chromium.html:166457` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2365. `release\win-unpacked\LICENSES.chromium.html:166457` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2366. `release\win-unpacked\LICENSES.chromium.html:166491` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2367. `release\win-unpacked\LICENSES.chromium.html:166491` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2368. `release\win-unpacked\LICENSES.chromium.html:166813` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2369. `release\win-unpacked\LICENSES.chromium.html:166813` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2370. `release\win-unpacked\LICENSES.chromium.html:167337` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2371. `release\win-unpacked\LICENSES.chromium.html:167337` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2372. `release\win-unpacked\LICENSES.chromium.html:167413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2373. `release\win-unpacked\LICENSES.chromium.html:167413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2374. `release\win-unpacked\LICENSES.chromium.html:167480` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2375. `release\win-unpacked\LICENSES.chromium.html:167480` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2376. `release\win-unpacked\LICENSES.chromium.html:167512` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2377. `release\win-unpacked\LICENSES.chromium.html:167512` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2378. `release\win-unpacked\LICENSES.chromium.html:167551` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2379. `release\win-unpacked\LICENSES.chromium.html:167551` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2380. `release\win-unpacked\LICENSES.chromium.html:167586` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2381. `release\win-unpacked\LICENSES.chromium.html:167586` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2382. `release\win-unpacked\LICENSES.chromium.html:167650` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2383. `release\win-unpacked\LICENSES.chromium.html:167650` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2384. `release\win-unpacked\LICENSES.chromium.html:167690` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2385. `release\win-unpacked\LICENSES.chromium.html:167690` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2386. `release\win-unpacked\LICENSES.chromium.html:167731` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2387. `release\win-unpacked\LICENSES.chromium.html:167731` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2388. `release\win-unpacked\LICENSES.chromium.html:167944` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2389. `release\win-unpacked\LICENSES.chromium.html:167944` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2390. `release\win-unpacked\LICENSES.chromium.html:168157` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2391. `release\win-unpacked\LICENSES.chromium.html:168157` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2392. `release\win-unpacked\LICENSES.chromium.html:168370` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2393. `release\win-unpacked\LICENSES.chromium.html:168370` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2394. `release\win-unpacked\LICENSES.chromium.html:168583` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2395. `release\win-unpacked\LICENSES.chromium.html:168583` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2396. `release\win-unpacked\LICENSES.chromium.html:168796` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2397. `release\win-unpacked\LICENSES.chromium.html:168796` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2398. `release\win-unpacked\LICENSES.chromium.html:169009` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2399. `release\win-unpacked\LICENSES.chromium.html:169009` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2400. `release\win-unpacked\LICENSES.chromium.html:169222` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2401. `release\win-unpacked\LICENSES.chromium.html:169222` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2402. `release\win-unpacked\LICENSES.chromium.html:169435` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2403. `release\win-unpacked\LICENSES.chromium.html:169435` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2404. `release\win-unpacked\LICENSES.chromium.html:169648` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2405. `release\win-unpacked\LICENSES.chromium.html:169648` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2406. `release\win-unpacked\LICENSES.chromium.html:169861` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2407. `release\win-unpacked\LICENSES.chromium.html:169861` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2408. `release\win-unpacked\LICENSES.chromium.html:170074` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2409. `release\win-unpacked\LICENSES.chromium.html:170074` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2410. `release\win-unpacked\LICENSES.chromium.html:170287` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2411. `release\win-unpacked\LICENSES.chromium.html:170287` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2412. `release\win-unpacked\LICENSES.chromium.html:170500` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2413. `release\win-unpacked\LICENSES.chromium.html:170500` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2414. `release\win-unpacked\LICENSES.chromium.html:170713` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2415. `release\win-unpacked\LICENSES.chromium.html:170713` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2416. `release\win-unpacked\LICENSES.chromium.html:170926` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2417. `release\win-unpacked\LICENSES.chromium.html:170926` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2418. `release\win-unpacked\LICENSES.chromium.html:170964` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2419. `release\win-unpacked\LICENSES.chromium.html:170964` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2420. `release\win-unpacked\LICENSES.chromium.html:171002` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2421. `release\win-unpacked\LICENSES.chromium.html:171002` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2422. `release\win-unpacked\LICENSES.chromium.html:171040` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2423. `release\win-unpacked\LICENSES.chromium.html:171040` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2424. `release\win-unpacked\LICENSES.chromium.html:171078` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2425. `release\win-unpacked\LICENSES.chromium.html:171078` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2426. `release\win-unpacked\LICENSES.chromium.html:171135` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2427. `release\win-unpacked\LICENSES.chromium.html:171135` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2428. `release\win-unpacked\LICENSES.chromium.html:171347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2429. `release\win-unpacked\LICENSES.chromium.html:171347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2430. `release\win-unpacked\LICENSES.chromium.html:171380` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2431. `release\win-unpacked\LICENSES.chromium.html:171380` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2432. `release\win-unpacked\LICENSES.chromium.html:171593` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2433. `release\win-unpacked\LICENSES.chromium.html:171593` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2434. `release\win-unpacked\LICENSES.chromium.html:171806` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2435. `release\win-unpacked\LICENSES.chromium.html:171806` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2436. `release\win-unpacked\LICENSES.chromium.html:171838` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2437. `release\win-unpacked\LICENSES.chromium.html:171838` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2438. `release\win-unpacked\LICENSES.chromium.html:172127` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2439. `release\win-unpacked\LICENSES.chromium.html:172127` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2440. `release\win-unpacked\LICENSES.chromium.html:172340` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2441. `release\win-unpacked\LICENSES.chromium.html:172340` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2442. `release\win-unpacked\LICENSES.chromium.html:172552` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2443. `release\win-unpacked\LICENSES.chromium.html:172552` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2444. `release\win-unpacked\LICENSES.chromium.html:172764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2445. `release\win-unpacked\LICENSES.chromium.html:172764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2446. `release\win-unpacked\LICENSES.chromium.html:172977` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2447. `release\win-unpacked\LICENSES.chromium.html:172977` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2448. `release\win-unpacked\LICENSES.chromium.html:173055` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2449. `release\win-unpacked\LICENSES.chromium.html:173055` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2450. `release\win-unpacked\LICENSES.chromium.html:173267` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2451. `release\win-unpacked\LICENSES.chromium.html:173267` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2452. `release\win-unpacked\LICENSES.chromium.html:173283` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2453. `release\win-unpacked\LICENSES.chromium.html:173283` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2454. `release\win-unpacked\LICENSES.chromium.html:173333` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2455. `release\win-unpacked\LICENSES.chromium.html:173333` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2456. `release\win-unpacked\LICENSES.chromium.html:173545` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2457. `release\win-unpacked\LICENSES.chromium.html:173545` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2458. `release\win-unpacked\LICENSES.chromium.html:173703` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2459. `release\win-unpacked\LICENSES.chromium.html:173703` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2460. `release\win-unpacked\LICENSES.chromium.html:173916` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2461. `release\win-unpacked\LICENSES.chromium.html:173916` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2462. `release\win-unpacked\LICENSES.chromium.html:174129` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2463. `release\win-unpacked\LICENSES.chromium.html:174129` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2464. `release\win-unpacked\LICENSES.chromium.html:174342` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2465. `release\win-unpacked\LICENSES.chromium.html:174342` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2466. `release\win-unpacked\LICENSES.chromium.html:174555` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2467. `release\win-unpacked\LICENSES.chromium.html:174555` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2468. `release\win-unpacked\LICENSES.chromium.html:174768` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2469. `release\win-unpacked\LICENSES.chromium.html:174768` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2470. `release\win-unpacked\LICENSES.chromium.html:174981` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2471. `release\win-unpacked\LICENSES.chromium.html:174981` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2472. `release\win-unpacked\LICENSES.chromium.html:175194` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2473. `release\win-unpacked\LICENSES.chromium.html:175194` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2474. `release\win-unpacked\LICENSES.chromium.html:175407` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2475. `release\win-unpacked\LICENSES.chromium.html:175407` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2476. `release\win-unpacked\LICENSES.chromium.html:175620` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2477. `release\win-unpacked\LICENSES.chromium.html:175620` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2478. `release\win-unpacked\LICENSES.chromium.html:175833` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2479. `release\win-unpacked\LICENSES.chromium.html:175833` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2480. `release\win-unpacked\LICENSES.chromium.html:176046` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2481. `release\win-unpacked\LICENSES.chromium.html:176046` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2482. `release\win-unpacked\LICENSES.chromium.html:176259` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2483. `release\win-unpacked\LICENSES.chromium.html:176259` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2484. `release\win-unpacked\LICENSES.chromium.html:176488` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2485. `release\win-unpacked\LICENSES.chromium.html:176488` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2486. `release\win-unpacked\LICENSES.chromium.html:176701` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2487. `release\win-unpacked\LICENSES.chromium.html:176701` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2488. `release\win-unpacked\LICENSES.chromium.html:176914` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2489. `release\win-unpacked\LICENSES.chromium.html:176914` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2490. `release\win-unpacked\LICENSES.chromium.html:177127` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2491. `release\win-unpacked\LICENSES.chromium.html:177127` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2492. `release\win-unpacked\LICENSES.chromium.html:177159` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2493. `release\win-unpacked\LICENSES.chromium.html:177159` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2494. `release\win-unpacked\LICENSES.chromium.html:177371` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2495. `release\win-unpacked\LICENSES.chromium.html:177371` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2496. `release\win-unpacked\LICENSES.chromium.html:177584` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2497. `release\win-unpacked\LICENSES.chromium.html:177584` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2498. `release\win-unpacked\LICENSES.chromium.html:177622` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2499. `release\win-unpacked\LICENSES.chromium.html:177622` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2500. `release\win-unpacked\LICENSES.chromium.html:177654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2501. `release\win-unpacked\LICENSES.chromium.html:177654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2502. `release\win-unpacked\LICENSES.chromium.html:177696` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2503. `release\win-unpacked\LICENSES.chromium.html:177696` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2504. `release\win-unpacked\LICENSES.chromium.html:177734` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2505. `release\win-unpacked\LICENSES.chromium.html:177734` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2506. `release\win-unpacked\LICENSES.chromium.html:177946` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2507. `release\win-unpacked\LICENSES.chromium.html:177946` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2508. `release\win-unpacked\LICENSES.chromium.html:178134` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2509. `release\win-unpacked\LICENSES.chromium.html:178134` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2510. `release\win-unpacked\LICENSES.chromium.html:178166` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2511. `release\win-unpacked\LICENSES.chromium.html:178166` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2512. `release\win-unpacked\LICENSES.chromium.html:178197` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2513. `release\win-unpacked\LICENSES.chromium.html:178197` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2514. `release\win-unpacked\LICENSES.chromium.html:178410` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2515. `release\win-unpacked\LICENSES.chromium.html:178410` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2516. `release\win-unpacked\LICENSES.chromium.html:178454` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2517. `release\win-unpacked\LICENSES.chromium.html:178454` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2518. `release\win-unpacked\LICENSES.chromium.html:178667` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2519. `release\win-unpacked\LICENSES.chromium.html:178667` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2520. `release\win-unpacked\LICENSES.chromium.html:178879` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2521. `release\win-unpacked\LICENSES.chromium.html:178879` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2522. `release\win-unpacked\LICENSES.chromium.html:179359` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2523. `release\win-unpacked\LICENSES.chromium.html:179359` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2524. `release\win-unpacked\LICENSES.chromium.html:179773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2525. `release\win-unpacked\LICENSES.chromium.html:179773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2526. `release\win-unpacked\LICENSES.chromium.html:179986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2527. `release\win-unpacked\LICENSES.chromium.html:179986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2528. `release\win-unpacked\LICENSES.chromium.html:180199` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2529. `release\win-unpacked\LICENSES.chromium.html:180199` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2530. `release\win-unpacked\LICENSES.chromium.html:180412` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2531. `release\win-unpacked\LICENSES.chromium.html:180412` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2532. `release\win-unpacked\LICENSES.chromium.html:180625` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2533. `release\win-unpacked\LICENSES.chromium.html:180625` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2534. `release\win-unpacked\LICENSES.chromium.html:180838` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2535. `release\win-unpacked\LICENSES.chromium.html:180838` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2536. `release\win-unpacked\LICENSES.chromium.html:181051` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2537. `release\win-unpacked\LICENSES.chromium.html:181051` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2538. `release\win-unpacked\LICENSES.chromium.html:181435` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2539. `release\win-unpacked\LICENSES.chromium.html:181435` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2540. `release\win-unpacked\LICENSES.chromium.html:184392` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2541. `release\win-unpacked\LICENSES.chromium.html:184392` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2542. `release\win-unpacked\LICENSES.chromium.html:184604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2543. `release\win-unpacked\LICENSES.chromium.html:184604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2544. `release\win-unpacked\LICENSES.chromium.html:184816` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2545. `release\win-unpacked\LICENSES.chromium.html:184816` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2546. `release\win-unpacked\LICENSES.chromium.html:185028` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2547. `release\win-unpacked\LICENSES.chromium.html:185028` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2548. `release\win-unpacked\LICENSES.chromium.html:185240` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2549. `release\win-unpacked\LICENSES.chromium.html:185240` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2550. `release\win-unpacked\LICENSES.chromium.html:185452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2551. `release\win-unpacked\LICENSES.chromium.html:185452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2552. `release\win-unpacked\LICENSES.chromium.html:185664` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2553. `release\win-unpacked\LICENSES.chromium.html:185664` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2554. `release\win-unpacked\LICENSES.chromium.html:185696` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2555. `release\win-unpacked\LICENSES.chromium.html:185696` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2556. `release\win-unpacked\LICENSES.chromium.html:185909` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2557. `release\win-unpacked\LICENSES.chromium.html:185909` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2558. `release\win-unpacked\LICENSES.chromium.html:185945` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2559. `release\win-unpacked\LICENSES.chromium.html:185945` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2560. `release\win-unpacked\LICENSES.chromium.html:186158` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2561. `release\win-unpacked\LICENSES.chromium.html:186158` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2562. `release\win-unpacked\LICENSES.chromium.html:186196` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2563. `release\win-unpacked\LICENSES.chromium.html:186196` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2564. `release\win-unpacked\LICENSES.chromium.html:186408` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2565. `release\win-unpacked\LICENSES.chromium.html:186408` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2566. `release\win-unpacked\LICENSES.chromium.html:186449` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2567. `release\win-unpacked\LICENSES.chromium.html:186449` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2568. `release\win-unpacked\LICENSES.chromium.html:186487` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2569. `release\win-unpacked\LICENSES.chromium.html:186487` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2570. `release\win-unpacked\LICENSES.chromium.html:186555` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2571. `release\win-unpacked\LICENSES.chromium.html:186555` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2572. `release\win-unpacked\LICENSES.chromium.html:186588` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2573. `release\win-unpacked\LICENSES.chromium.html:186588` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2574. `release\win-unpacked\LICENSES.chromium.html:186638` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2575. `release\win-unpacked\LICENSES.chromium.html:186638` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2576. `release\win-unpacked\LICENSES.chromium.html:186693` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2577. `release\win-unpacked\LICENSES.chromium.html:186693` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2578. `release\win-unpacked\LICENSES.chromium.html:186729` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2579. `release\win-unpacked\LICENSES.chromium.html:186729` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2580. `release\win-unpacked\LICENSES.chromium.html:186767` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2581. `release\win-unpacked\LICENSES.chromium.html:186767` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2582. `release\win-unpacked\LICENSES.chromium.html:186980` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2583. `release\win-unpacked\LICENSES.chromium.html:186980` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2584. `release\win-unpacked\LICENSES.chromium.html:187193` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2585. `release\win-unpacked\LICENSES.chromium.html:187193` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2586. `release\win-unpacked\LICENSES.chromium.html:187406` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2587. `release\win-unpacked\LICENSES.chromium.html:187406` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2588. `release\win-unpacked\LICENSES.chromium.html:187619` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2589. `release\win-unpacked\LICENSES.chromium.html:187619` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2590. `release\win-unpacked\LICENSES.chromium.html:187651` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2591. `release\win-unpacked\LICENSES.chromium.html:187651` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2592. `release\win-unpacked\LICENSES.chromium.html:187683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2593. `release\win-unpacked\LICENSES.chromium.html:187683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2594. `release\win-unpacked\LICENSES.chromium.html:187896` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2595. `release\win-unpacked\LICENSES.chromium.html:187896` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2596. `release\win-unpacked\LICENSES.chromium.html:188109` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2597. `release\win-unpacked\LICENSES.chromium.html:188109` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2598. `release\win-unpacked\LICENSES.chromium.html:188321` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2599. `release\win-unpacked\LICENSES.chromium.html:188321` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2600. `release\win-unpacked\LICENSES.chromium.html:188533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2601. `release\win-unpacked\LICENSES.chromium.html:188533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2602. `release\win-unpacked\LICENSES.chromium.html:188564` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2603. `release\win-unpacked\LICENSES.chromium.html:188564` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2604. `release\win-unpacked\LICENSES.chromium.html:188602` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2605. `release\win-unpacked\LICENSES.chromium.html:188602` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2606. `release\win-unpacked\LICENSES.chromium.html:188843` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2607. `release\win-unpacked\LICENSES.chromium.html:188843` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2608. `release\win-unpacked\LICENSES.chromium.html:189139` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2609. `release\win-unpacked\LICENSES.chromium.html:189139` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2610. `release\win-unpacked\LICENSES.chromium.html:189195` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2611. `release\win-unpacked\LICENSES.chromium.html:189195` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2612. `release\win-unpacked\LICENSES.chromium.html:189725` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2613. `release\win-unpacked\LICENSES.chromium.html:189725` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2614. `release\win-unpacked\LICENSES.chromium.html:197664` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2615. `release\win-unpacked\LICENSES.chromium.html:197664` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2616. `release\win-unpacked\LICENSES.chromium.html:203234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2617. `release\win-unpacked\LICENSES.chromium.html:203234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2618. `release\win-unpacked\LICENSES.chromium.html:211054` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2619. `release\win-unpacked\LICENSES.chromium.html:211054` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2620. `release\win-unpacked\LICENSES.chromium.html:217126` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2621. `release\win-unpacked\LICENSES.chromium.html:217126` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2622. `release\win-unpacked\LICENSES.chromium.html:221799` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2623. `release\win-unpacked\LICENSES.chromium.html:221799` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2624. `release\win-unpacked\LICENSES.chromium.html:226472` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2625. `release\win-unpacked\LICENSES.chromium.html:226472` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2626. `release\win-unpacked\LICENSES.chromium.html:233396` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2627. `release\win-unpacked\LICENSES.chromium.html:233396` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2628. `release\win-unpacked\LICENSES.chromium.html:241519` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2629. `release\win-unpacked\LICENSES.chromium.html:241519` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2630. `release\win-unpacked\LICENSES.chromium.html:242781` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2631. `release\win-unpacked\LICENSES.chromium.html:242781` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2632. `release\win-unpacked\LICENSES.chromium.html:248313` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2633. `release\win-unpacked\LICENSES.chromium.html:248313` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2634. `release\win-unpacked\LICENSES.chromium.html:254619` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2635. `release\win-unpacked\LICENSES.chromium.html:254619` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2636. `release\win-unpacked\LICENSES.chromium.html:256082` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2637. `release\win-unpacked\LICENSES.chromium.html:256082` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2638. `release\win-unpacked\LICENSES.chromium.html:257174` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2639. `release\win-unpacked\LICENSES.chromium.html:257174` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2640. `release\win-unpacked\LICENSES.chromium.html:262707` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2641. `release\win-unpacked\LICENSES.chromium.html:262707` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2642. `release\win-unpacked\LICENSES.chromium.html:264172` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2643. `release\win-unpacked\LICENSES.chromium.html:264172` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2644. `release\win-unpacked\LICENSES.chromium.html:270484` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2645. `release\win-unpacked\LICENSES.chromium.html:270484` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2646. `release\win-unpacked\LICENSES.chromium.html:276502` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2647. `release\win-unpacked\LICENSES.chromium.html:276502` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2648. `release\win-unpacked\LICENSES.chromium.html:277764` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2649. `release\win-unpacked\LICENSES.chromium.html:277764` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2650. `release\win-unpacked\LICENSES.chromium.html:279227` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2651. `release\win-unpacked\LICENSES.chromium.html:279227` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2652. `release\win-unpacked\LICENSES.chromium.html:283900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2653. `release\win-unpacked\LICENSES.chromium.html:283900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2654. `release\win-unpacked\LICENSES.chromium.html:291035` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2655. `release\win-unpacked\LICENSES.chromium.html:291035` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2656. `release\win-unpacked\LICENSES.chromium.html:292704` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2657. `release\win-unpacked\LICENSES.chromium.html:292704` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2658. `release\win-unpacked\LICENSES.chromium.html:294373` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2659. `release\win-unpacked\LICENSES.chromium.html:294373` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2660. `release\win-unpacked\LICENSES.chromium.html:294586` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2661. `release\win-unpacked\LICENSES.chromium.html:294586` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2662. `release\win-unpacked\LICENSES.chromium.html:294798` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2663. `release\win-unpacked\LICENSES.chromium.html:294798` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2664. `release\win-unpacked\LICENSES.chromium.html:294836` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2665. `release\win-unpacked\LICENSES.chromium.html:294836` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2666. `release\win-unpacked\LICENSES.chromium.html:294874` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2667. `release\win-unpacked\LICENSES.chromium.html:294874` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2668. `release\win-unpacked\LICENSES.chromium.html:294976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2669. `release\win-unpacked\LICENSES.chromium.html:294976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2670. `release\win-unpacked\LICENSES.chromium.html:295033` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2671. `release\win-unpacked\LICENSES.chromium.html:295033` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2672. `release\win-unpacked\LICENSES.chromium.html:295246` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2673. `release\win-unpacked\LICENSES.chromium.html:295246` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2674. `release\win-unpacked\LICENSES.chromium.html:295459` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2675. `release\win-unpacked\LICENSES.chromium.html:295459` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2676. `release\win-unpacked\LICENSES.chromium.html:295672` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2677. `release\win-unpacked\LICENSES.chromium.html:295672` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2678. `release\win-unpacked\LICENSES.chromium.html:295885` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2679. `release\win-unpacked\LICENSES.chromium.html:295885` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2680. `release\win-unpacked\LICENSES.chromium.html:296098` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2681. `release\win-unpacked\LICENSES.chromium.html:296098` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2682. `release\win-unpacked\LICENSES.chromium.html:296141` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2683. `release\win-unpacked\LICENSES.chromium.html:296141` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2684. `release\win-unpacked\LICENSES.chromium.html:296353` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2685. `release\win-unpacked\LICENSES.chromium.html:296353` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2686. `release\win-unpacked\LICENSES.chromium.html:296566` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2687. `release\win-unpacked\LICENSES.chromium.html:296566` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2688. `release\win-unpacked\LICENSES.chromium.html:296779` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2689. `release\win-unpacked\LICENSES.chromium.html:296779` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2690. `release\win-unpacked\LICENSES.chromium.html:296991` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2691. `release\win-unpacked\LICENSES.chromium.html:296991` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2692. `release\win-unpacked\LICENSES.chromium.html:297203` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2693. `release\win-unpacked\LICENSES.chromium.html:297203` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2694. `release\win-unpacked\LICENSES.chromium.html:297415` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2695. `release\win-unpacked\LICENSES.chromium.html:297415` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2696. `release\win-unpacked\LICENSES.chromium.html:297602` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2697. `release\win-unpacked\LICENSES.chromium.html:297602` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2698. `release\win-unpacked\LICENSES.chromium.html:297815` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2699. `release\win-unpacked\LICENSES.chromium.html:297815` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2700. `release\win-unpacked\LICENSES.chromium.html:297845` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2701. `release\win-unpacked\LICENSES.chromium.html:297845` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2702. `release\win-unpacked\LICENSES.chromium.html:297888` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2703. `release\win-unpacked\LICENSES.chromium.html:297888` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2704. `release\win-unpacked\LICENSES.chromium.html:297928` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2705. `release\win-unpacked\LICENSES.chromium.html:297928` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2706. `release\win-unpacked\LICENSES.chromium.html:297971` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2707. `release\win-unpacked\LICENSES.chromium.html:297971` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2708. `release\win-unpacked\LICENSES.chromium.html:298184` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2709. `release\win-unpacked\LICENSES.chromium.html:298184` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2710. `release\win-unpacked\LICENSES.chromium.html:298397` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2711. `release\win-unpacked\LICENSES.chromium.html:298397` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2712. `release\win-unpacked\LICENSES.chromium.html:298434` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2713. `release\win-unpacked\LICENSES.chromium.html:298434` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2714. `release\win-unpacked\LICENSES.chromium.html:298463` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2715. `release\win-unpacked\LICENSES.chromium.html:298463` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2716. `release\win-unpacked\LICENSES.chromium.html:298501` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2717. `release\win-unpacked\LICENSES.chromium.html:298501` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2718. `release\win-unpacked\LICENSES.chromium.html:298714` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2719. `release\win-unpacked\LICENSES.chromium.html:298714` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2720. `release\win-unpacked\LICENSES.chromium.html:298926` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2721. `release\win-unpacked\LICENSES.chromium.html:298926` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2722. `release\win-unpacked\LICENSES.chromium.html:298961` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2723. `release\win-unpacked\LICENSES.chromium.html:298961` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2724. `release\win-unpacked\LICENSES.chromium.html:299000` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2725. `release\win-unpacked\LICENSES.chromium.html:299000` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2726. `release\win-unpacked\LICENSES.chromium.html:299186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2727. `release\win-unpacked\LICENSES.chromium.html:299186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2728. `release\win-unpacked\LICENSES.chromium.html:299215` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2729. `release\win-unpacked\LICENSES.chromium.html:299215` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2730. `release\win-unpacked\LICENSES.chromium.html:299428` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2731. `release\win-unpacked\LICENSES.chromium.html:299428` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2732. `release\win-unpacked\LICENSES.chromium.html:299466` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2733. `release\win-unpacked\LICENSES.chromium.html:299466` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2734. `release\win-unpacked\LICENSES.chromium.html:299653` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2735. `release\win-unpacked\LICENSES.chromium.html:299653` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2736. `release\win-unpacked\LICENSES.chromium.html:299698` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2737. `release\win-unpacked\LICENSES.chromium.html:299698` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2738. `release\win-unpacked\LICENSES.chromium.html:299742` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2739. `release\win-unpacked\LICENSES.chromium.html:299742` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2740. `release\win-unpacked\LICENSES.chromium.html:299780` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2741. `release\win-unpacked\LICENSES.chromium.html:299780` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2742. `release\win-unpacked\LICENSES.chromium.html:299798` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2743. `release\win-unpacked\LICENSES.chromium.html:299798` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2744. `release\win-unpacked\LICENSES.chromium.html:299876` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2745. `release\win-unpacked\LICENSES.chromium.html:299876` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2746. `release\win-unpacked\LICENSES.chromium.html:299900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2747. `release\win-unpacked\LICENSES.chromium.html:299900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2748. `release\win-unpacked\LICENSES.chromium.html:299942` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2749. `release\win-unpacked\LICENSES.chromium.html:299942` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2750. `release\win-unpacked\LICENSES.chromium.html:300155` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2751. `release\win-unpacked\LICENSES.chromium.html:300155` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2752. `release\win-unpacked\LICENSES.chromium.html:300187` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2753. `release\win-unpacked\LICENSES.chromium.html:300187` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2754. `release\win-unpacked\LICENSES.chromium.html:300374` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2755. `release\win-unpacked\LICENSES.chromium.html:300374` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2756. `release\win-unpacked\LICENSES.chromium.html:300561` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2757. `release\win-unpacked\LICENSES.chromium.html:300561` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2758. `release\win-unpacked\LICENSES.chromium.html:300773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2759. `release\win-unpacked\LICENSES.chromium.html:300773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2760. `release\win-unpacked\LICENSES.chromium.html:300985` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2761. `release\win-unpacked\LICENSES.chromium.html:300985` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2762. `release\win-unpacked\LICENSES.chromium.html:301197` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2763. `release\win-unpacked\LICENSES.chromium.html:301197` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2764. `release\win-unpacked\LICENSES.chromium.html:301254` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2765. `release\win-unpacked\LICENSES.chromium.html:301254` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2766. `release\win-unpacked\LICENSES.chromium.html:301467` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2767. `release\win-unpacked\LICENSES.chromium.html:301467` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2768. `release\win-unpacked\LICENSES.chromium.html:315300` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2769. `release\win-unpacked\LICENSES.chromium.html:315300` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2770. `release\win-unpacked\LICENSES.chromium.html:315486` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2771. `release\win-unpacked\LICENSES.chromium.html:315486` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2772. `release\win-unpacked\LICENSES.chromium.html:315699` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2773. `release\win-unpacked\LICENSES.chromium.html:315699` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2774. `release\win-unpacked\LICENSES.chromium.html:315912` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2775. `release\win-unpacked\LICENSES.chromium.html:315912` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2776. `release\win-unpacked\LICENSES.chromium.html:316125` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2777. `release\win-unpacked\LICENSES.chromium.html:316125` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2778. `release\win-unpacked\LICENSES.chromium.html:316312` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2779. `release\win-unpacked\LICENSES.chromium.html:316312` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2780. `release\win-unpacked\LICENSES.chromium.html:316525` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2781. `release\win-unpacked\LICENSES.chromium.html:316525` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2782. `release\win-unpacked\LICENSES.chromium.html:316738` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2783. `release\win-unpacked\LICENSES.chromium.html:316738` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2784. `release\win-unpacked\LICENSES.chromium.html:316949` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2785. `release\win-unpacked\LICENSES.chromium.html:316949` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2786. `release\win-unpacked\LICENSES.chromium.html:317136` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2787. `release\win-unpacked\LICENSES.chromium.html:317136` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2788. `release\win-unpacked\LICENSES.chromium.html:317349` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2789. `release\win-unpacked\LICENSES.chromium.html:317349` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2790. `release\win-unpacked\LICENSES.chromium.html:317562` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2791. `release\win-unpacked\LICENSES.chromium.html:317562` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2792. `release\win-unpacked\LICENSES.chromium.html:317775` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2793. `release\win-unpacked\LICENSES.chromium.html:317775` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2794. `release\win-unpacked\LICENSES.chromium.html:317987` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2795. `release\win-unpacked\LICENSES.chromium.html:317987` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2796. `release\win-unpacked\LICENSES.chromium.html:331273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2797. `release\win-unpacked\LICENSES.chromium.html:331273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2798. `release\win-unpacked\LICENSES.chromium.html:331311` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2799. `release\win-unpacked\LICENSES.chromium.html:331311` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2800. `release\win-unpacked\LICENSES.chromium.html:331524` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2801. `release\win-unpacked\LICENSES.chromium.html:331524` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2802. `release\win-unpacked\LICENSES.chromium.html:331784` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2803. `release\win-unpacked\LICENSES.chromium.html:331784` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2804. `release\win-unpacked\LICENSES.chromium.html:332086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2805. `release\win-unpacked\LICENSES.chromium.html:332086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2806. `release\win-unpacked\LICENSES.chromium.html:332273` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2807. `release\win-unpacked\LICENSES.chromium.html:332273` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2808. `release\win-unpacked\LICENSES.chromium.html:332460` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2809. `release\win-unpacked\LICENSES.chromium.html:332460` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2810. `release\win-unpacked\LICENSES.chromium.html:332647` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2811. `release\win-unpacked\LICENSES.chromium.html:332647` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2812. `release\win-unpacked\LICENSES.chromium.html:332834` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2813. `release\win-unpacked\LICENSES.chromium.html:332834` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2814. `release\win-unpacked\LICENSES.chromium.html:333021` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2815. `release\win-unpacked\LICENSES.chromium.html:333021` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2816. `release\win-unpacked\LICENSES.chromium.html:333057` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2817. `release\win-unpacked\LICENSES.chromium.html:333057` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2818. `release\win-unpacked\LICENSES.chromium.html:333269` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2819. `release\win-unpacked\LICENSES.chromium.html:333269` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2820. `release\win-unpacked\LICENSES.chromium.html:333347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2821. `release\win-unpacked\LICENSES.chromium.html:333347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2822. `release\win-unpacked\LICENSES.chromium.html:333560` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2823. `release\win-unpacked\LICENSES.chromium.html:333560` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2824. `release\win-unpacked\LICENSES.chromium.html:333773` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2825. `release\win-unpacked\LICENSES.chromium.html:333773` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2826. `release\win-unpacked\LICENSES.chromium.html:333986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2827. `release\win-unpacked\LICENSES.chromium.html:333986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2828. `release\win-unpacked\LICENSES.chromium.html:334199` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2829. `release\win-unpacked\LICENSES.chromium.html:334199` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2830. `release\win-unpacked\LICENSES.chromium.html:334412` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2831. `release\win-unpacked\LICENSES.chromium.html:334412` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2832. `release\win-unpacked\LICENSES.chromium.html:334444` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2833. `release\win-unpacked\LICENSES.chromium.html:334444` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2834. `release\win-unpacked\LICENSES.chromium.html:334473` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2835. `release\win-unpacked\LICENSES.chromium.html:334473` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2836. `release\win-unpacked\LICENSES.chromium.html:334685` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2837. `release\win-unpacked\LICENSES.chromium.html:334685` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2838. `release\win-unpacked\LICENSES.chromium.html:334715` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2839. `release\win-unpacked\LICENSES.chromium.html:334715` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2840. `release\win-unpacked\LICENSES.chromium.html:334744` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2841. `release\win-unpacked\LICENSES.chromium.html:334744` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2842. `release\win-unpacked\LICENSES.chromium.html:334777` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2843. `release\win-unpacked\LICENSES.chromium.html:334777` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2844. `release\win-unpacked\LICENSES.chromium.html:334855` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2845. `release\win-unpacked\LICENSES.chromium.html:334855` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2846. `release\win-unpacked\LICENSES.chromium.html:334895` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2847. `release\win-unpacked\LICENSES.chromium.html:334895` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2848. `release\win-unpacked\LICENSES.chromium.html:334973` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2849. `release\win-unpacked\LICENSES.chromium.html:334973` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2850. `release\win-unpacked\LICENSES.chromium.html:335186` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2851. `release\win-unpacked\LICENSES.chromium.html:335186` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2852. `release\win-unpacked\LICENSES.chromium.html:335398` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2853. `release\win-unpacked\LICENSES.chromium.html:335398` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2854. `release\win-unpacked\LICENSES.chromium.html:335432` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2855. `release\win-unpacked\LICENSES.chromium.html:335432` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2856. `release\win-unpacked\LICENSES.chromium.html:335497` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2857. `release\win-unpacked\LICENSES.chromium.html:335497` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2858. `release\win-unpacked\LICENSES.chromium.html:335533` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2859. `release\win-unpacked\LICENSES.chromium.html:335533` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2860. `release\win-unpacked\LICENSES.chromium.html:336046` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2861. `release\win-unpacked\LICENSES.chromium.html:336046` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2862. `release\win-unpacked\LICENSES.chromium.html:336234` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2863. `release\win-unpacked\LICENSES.chromium.html:336234` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2864. `release\win-unpacked\LICENSES.chromium.html:336447` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2865. `release\win-unpacked\LICENSES.chromium.html:336447` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2866. `release\win-unpacked\LICENSES.chromium.html:336660` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2867. `release\win-unpacked\LICENSES.chromium.html:336660` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2868. `release\win-unpacked\LICENSES.chromium.html:337173` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2869. `release\win-unpacked\LICENSES.chromium.html:337173` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2870. `release\win-unpacked\LICENSES.chromium.html:337386` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2871. `release\win-unpacked\LICENSES.chromium.html:337386` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2872. `release\win-unpacked\LICENSES.chromium.html:337424` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2873. `release\win-unpacked\LICENSES.chromium.html:337424` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2874. `release\win-unpacked\LICENSES.chromium.html:337637` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2875. `release\win-unpacked\LICENSES.chromium.html:337637` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2876. `release\win-unpacked\LICENSES.chromium.html:337654` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2877. `release\win-unpacked\LICENSES.chromium.html:337654` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2878. `release\win-unpacked\LICENSES.chromium.html:337867` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2879. `release\win-unpacked\LICENSES.chromium.html:337867` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2880. `release\win-unpacked\LICENSES.chromium.html:337988` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2881. `release\win-unpacked\LICENSES.chromium.html:337988` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2882. `release\win-unpacked\LICENSES.chromium.html:338200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2883. `release\win-unpacked\LICENSES.chromium.html:338200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2884. `release\win-unpacked\LICENSES.chromium.html:338413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2885. `release\win-unpacked\LICENSES.chromium.html:338413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2886. `release\win-unpacked\LICENSES.chromium.html:338626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2887. `release\win-unpacked\LICENSES.chromium.html:338626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2888. `release\win-unpacked\LICENSES.chromium.html:338645` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2889. `release\win-unpacked\LICENSES.chromium.html:338645` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2890. `release\win-unpacked\LICENSES.chromium.html:338858` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2891. `release\win-unpacked\LICENSES.chromium.html:338858` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2892. `release\win-unpacked\LICENSES.chromium.html:338890` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2893. `release\win-unpacked\LICENSES.chromium.html:338890` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2894. `release\win-unpacked\LICENSES.chromium.html:338922` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2895. `release\win-unpacked\LICENSES.chromium.html:338922` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2896. `release\win-unpacked\LICENSES.chromium.html:338962` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2897. `release\win-unpacked\LICENSES.chromium.html:338962` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2898. `release\win-unpacked\LICENSES.chromium.html:339175` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2899. `release\win-unpacked\LICENSES.chromium.html:339175` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2900. `release\win-unpacked\LICENSES.chromium.html:339388` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2901. `release\win-unpacked\LICENSES.chromium.html:339388` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2902. `release\win-unpacked\LICENSES.chromium.html:339771` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2903. `release\win-unpacked\LICENSES.chromium.html:339771` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2904. `release\win-unpacked\LICENSES.chromium.html:340154` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2905. `release\win-unpacked\LICENSES.chromium.html:340154` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2906. `release\win-unpacked\LICENSES.chromium.html:340537` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2907. `release\win-unpacked\LICENSES.chromium.html:340537` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2908. `release\win-unpacked\LICENSES.chromium.html:340920` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2909. `release\win-unpacked\LICENSES.chromium.html:340920` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2910. `release\win-unpacked\LICENSES.chromium.html:341303` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2911. `release\win-unpacked\LICENSES.chromium.html:341303` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2912. `release\win-unpacked\LICENSES.chromium.html:341686` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2913. `release\win-unpacked\LICENSES.chromium.html:341686` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2914. `release\win-unpacked\LICENSES.chromium.html:342069` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2915. `release\win-unpacked\LICENSES.chromium.html:342069` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2916. `release\win-unpacked\LICENSES.chromium.html:342452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2917. `release\win-unpacked\LICENSES.chromium.html:342452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2918. `release\win-unpacked\LICENSES.chromium.html:342639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2919. `release\win-unpacked\LICENSES.chromium.html:342639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2920. `release\win-unpacked\LICENSES.chromium.html:342657` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2921. `release\win-unpacked\LICENSES.chromium.html:342657` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2922. `release\win-unpacked\LICENSES.chromium.html:342688` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2923. `release\win-unpacked\LICENSES.chromium.html:342688` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2924. `release\win-unpacked\LICENSES.chromium.html:342900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2925. `release\win-unpacked\LICENSES.chromium.html:342900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2926. `release\win-unpacked\LICENSES.chromium.html:343112` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2927. `release\win-unpacked\LICENSES.chromium.html:343112` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2928. `release\win-unpacked\LICENSES.chromium.html:343326` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2929. `release\win-unpacked\LICENSES.chromium.html:343326` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2930. `release\win-unpacked\LICENSES.chromium.html:343539` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2931. `release\win-unpacked\LICENSES.chromium.html:343539` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2932. `release\win-unpacked\LICENSES.chromium.html:343762` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2933. `release\win-unpacked\LICENSES.chromium.html:343762` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2934. `release\win-unpacked\LICENSES.chromium.html:343976` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2935. `release\win-unpacked\LICENSES.chromium.html:343976` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2936. `release\win-unpacked\LICENSES.chromium.html:344189` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2937. `release\win-unpacked\LICENSES.chromium.html:344189` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2938. `release\win-unpacked\LICENSES.chromium.html:344221` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2939. `release\win-unpacked\LICENSES.chromium.html:344221` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2940. `release\win-unpacked\LICENSES.chromium.html:344433` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2941. `release\win-unpacked\LICENSES.chromium.html:344433` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2942. `release\win-unpacked\LICENSES.chromium.html:344471` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2943. `release\win-unpacked\LICENSES.chromium.html:344471` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2944. `release\win-unpacked\LICENSES.chromium.html:344683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2945. `release\win-unpacked\LICENSES.chromium.html:344683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2946. `release\win-unpacked\LICENSES.chromium.html:344714` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2947. `release\win-unpacked\LICENSES.chromium.html:344714` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2948. `release\win-unpacked\LICENSES.chromium.html:344927` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2949. `release\win-unpacked\LICENSES.chromium.html:344927` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2950. `release\win-unpacked\LICENSES.chromium.html:344955` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2951. `release\win-unpacked\LICENSES.chromium.html:344955` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2952. `release\win-unpacked\LICENSES.chromium.html:344986` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2953. `release\win-unpacked\LICENSES.chromium.html:344986` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2954. `release\win-unpacked\LICENSES.chromium.html:345173` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2955. `release\win-unpacked\LICENSES.chromium.html:345173` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2956. `release\win-unpacked\LICENSES.chromium.html:345360` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2957. `release\win-unpacked\LICENSES.chromium.html:345360` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2958. `release\win-unpacked\LICENSES.chromium.html:345572` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2959. `release\win-unpacked\LICENSES.chromium.html:345572` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2960. `release\win-unpacked\LICENSES.chromium.html:345604` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2961. `release\win-unpacked\LICENSES.chromium.html:345604` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2962. `release\win-unpacked\LICENSES.chromium.html:345661` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2963. `release\win-unpacked\LICENSES.chromium.html:345661` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2964. `release\win-unpacked\LICENSES.chromium.html:345693` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2965. `release\win-unpacked\LICENSES.chromium.html:345693` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2966. `release\win-unpacked\LICENSES.chromium.html:345906` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2967. `release\win-unpacked\LICENSES.chromium.html:345906` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2968. `release\win-unpacked\LICENSES.chromium.html:346119` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2969. `release\win-unpacked\LICENSES.chromium.html:346119` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2970. `release\win-unpacked\LICENSES.chromium.html:346332` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2971. `release\win-unpacked\LICENSES.chromium.html:346332` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2972. `release\win-unpacked\LICENSES.chromium.html:346490` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2973. `release\win-unpacked\LICENSES.chromium.html:346490` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2974. `release\win-unpacked\LICENSES.chromium.html:346648` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2975. `release\win-unpacked\LICENSES.chromium.html:346648` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2976. `release\win-unpacked\LICENSES.chromium.html:347011` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2977. `release\win-unpacked\LICENSES.chromium.html:347011` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2978. `release\win-unpacked\LICENSES.chromium.html:347223` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2979. `release\win-unpacked\LICENSES.chromium.html:347223` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2980. `release\win-unpacked\LICENSES.chromium.html:347436` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2981. `release\win-unpacked\LICENSES.chromium.html:347436` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2982. `release\win-unpacked\LICENSES.chromium.html:347647` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2983. `release\win-unpacked\LICENSES.chromium.html:347647` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2984. `release\win-unpacked\LICENSES.chromium.html:347679` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2985. `release\win-unpacked\LICENSES.chromium.html:347679` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2986. `release\win-unpacked\LICENSES.chromium.html:347866` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2987. `release\win-unpacked\LICENSES.chromium.html:347866` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2988. `release\win-unpacked\LICENSES.chromium.html:348079` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2989. `release\win-unpacked\LICENSES.chromium.html:348079` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2990. `release\win-unpacked\LICENSES.chromium.html:348136` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2991. `release\win-unpacked\LICENSES.chromium.html:348136` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2992. `release\win-unpacked\LICENSES.chromium.html:348364` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2993. `release\win-unpacked\LICENSES.chromium.html:348364` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2994. `release\win-unpacked\LICENSES.chromium.html:348576` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2995. `release\win-unpacked\LICENSES.chromium.html:348576` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2996. `release\win-unpacked\LICENSES.chromium.html:348629` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2997. `release\win-unpacked\LICENSES.chromium.html:348629` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2998. `release\win-unpacked\LICENSES.chromium.html:348842` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2999. `release\win-unpacked\LICENSES.chromium.html:348842` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3000. `release\win-unpacked\LICENSES.chromium.html:348875` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3001. `release\win-unpacked\LICENSES.chromium.html:348875` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3002. `release\win-unpacked\LICENSES.chromium.html:348951` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3003. `release\win-unpacked\LICENSES.chromium.html:348951` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3004. `release\win-unpacked\LICENSES.chromium.html:349164` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3005. `release\win-unpacked\LICENSES.chromium.html:349164` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3006. `release\win-unpacked\LICENSES.chromium.html:349376` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3007. `release\win-unpacked\LICENSES.chromium.html:349376` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3008. `release\win-unpacked\LICENSES.chromium.html:349898` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3009. `release\win-unpacked\LICENSES.chromium.html:349898` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3010. `release\win-unpacked\LICENSES.chromium.html:349915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3011. `release\win-unpacked\LICENSES.chromium.html:349915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3012. `release\win-unpacked\LICENSES.chromium.html:349987` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3013. `release\win-unpacked\LICENSES.chromium.html:349987` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3014. `release\win-unpacked\LICENSES.chromium.html:350200` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3015. `release\win-unpacked\LICENSES.chromium.html:350200` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3016. `release\win-unpacked\LICENSES.chromium.html:350413` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3017. `release\win-unpacked\LICENSES.chromium.html:350413` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3018. `release\win-unpacked\LICENSES.chromium.html:350626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3019. `release\win-unpacked\LICENSES.chromium.html:350626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3020. `release\win-unpacked\LICENSES.chromium.html:350839` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3021. `release\win-unpacked\LICENSES.chromium.html:350839` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3022. `release\win-unpacked\LICENSES.chromium.html:350869` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3023. `release\win-unpacked\LICENSES.chromium.html:350869` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3024. `release\win-unpacked\LICENSES.chromium.html:351082` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3025. `release\win-unpacked\LICENSES.chromium.html:351082` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3026. `release\win-unpacked\LICENSES.chromium.html:351120` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3027. `release\win-unpacked\LICENSES.chromium.html:351120` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3028. `release\win-unpacked\LICENSES.chromium.html:351338` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3029. `release\win-unpacked\LICENSES.chromium.html:351338` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3030. `release\win-unpacked\LICENSES.chromium.html:351368` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3031. `release\win-unpacked\LICENSES.chromium.html:351368` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3032. `release\win-unpacked\LICENSES.chromium.html:351556` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3033. `release\win-unpacked\LICENSES.chromium.html:351556` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3034. `release\win-unpacked\LICENSES.chromium.html:351596` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3035. `release\win-unpacked\LICENSES.chromium.html:351596` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3036. `release\win-unpacked\LICENSES.chromium.html:351640` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3037. `release\win-unpacked\LICENSES.chromium.html:351640` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3038. `release\win-unpacked\LICENSES.chromium.html:351853` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3039. `release\win-unpacked\LICENSES.chromium.html:351853` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3040. `release\win-unpacked\LICENSES.chromium.html:352008` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3041. `release\win-unpacked\LICENSES.chromium.html:352008` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3042. `release\win-unpacked\LICENSES.chromium.html:353002` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3043. `release\win-unpacked\LICENSES.chromium.html:353002` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3044. `release\win-unpacked\LICENSES.chromium.html:353215` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3045. `release\win-unpacked\LICENSES.chromium.html:353215` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3046. `release\win-unpacked\LICENSES.chromium.html:353281` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3047. `release\win-unpacked\LICENSES.chromium.html:353281` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3048. `release\win-unpacked\LICENSES.chromium.html:353347` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3049. `release\win-unpacked\LICENSES.chromium.html:353347` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3050. `release\win-unpacked\LICENSES.chromium.html:353387` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3051. `release\win-unpacked\LICENSES.chromium.html:353387` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3052. `release\win-unpacked\LICENSES.chromium.html:353420` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3053. `release\win-unpacked\LICENSES.chromium.html:353420` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3054. `release\win-unpacked\LICENSES.chromium.html:353452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3055. `release\win-unpacked\LICENSES.chromium.html:353452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3056. `release\win-unpacked\LICENSES.chromium.html:353665` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3057. `release\win-unpacked\LICENSES.chromium.html:353665` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3058. `release\win-unpacked\LICENSES.chromium.html:353878` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3059. `release\win-unpacked\LICENSES.chromium.html:353878` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3060. `release\win-unpacked\LICENSES.chromium.html:353911` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3061. `release\win-unpacked\LICENSES.chromium.html:353911` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3062. `release\win-unpacked\LICENSES.chromium.html:354123` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3063. `release\win-unpacked\LICENSES.chromium.html:354123` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3064. `release\win-unpacked\LICENSES.chromium.html:354335` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3065. `release\win-unpacked\LICENSES.chromium.html:354335` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3066. `release\win-unpacked\LICENSES.chromium.html:354547` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3067. `release\win-unpacked\LICENSES.chromium.html:354547` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3068. `release\win-unpacked\LICENSES.chromium.html:354759` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3069. `release\win-unpacked\LICENSES.chromium.html:354759` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3070. `release\win-unpacked\LICENSES.chromium.html:354971` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3071. `release\win-unpacked\LICENSES.chromium.html:354971` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3072. `release\win-unpacked\LICENSES.chromium.html:355183` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3073. `release\win-unpacked\LICENSES.chromium.html:355183` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3074. `release\win-unpacked\LICENSES.chromium.html:355213` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3075. `release\win-unpacked\LICENSES.chromium.html:355213` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3076. `release\win-unpacked\LICENSES.chromium.html:355426` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3077. `release\win-unpacked\LICENSES.chromium.html:355426` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3078. `release\win-unpacked\LICENSES.chromium.html:355639` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3079. `release\win-unpacked\LICENSES.chromium.html:355639` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3080. `release\win-unpacked\LICENSES.chromium.html:355717` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3081. `release\win-unpacked\LICENSES.chromium.html:355717` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3082. `release\win-unpacked\LICENSES.chromium.html:355774` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3083. `release\win-unpacked\LICENSES.chromium.html:355774` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3084. `release\win-unpacked\LICENSES.chromium.html:355996` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3085. `release\win-unpacked\LICENSES.chromium.html:355996` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3086. `release\win-unpacked\LICENSES.chromium.html:356051` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3087. `release\win-unpacked\LICENSES.chromium.html:356051` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3088. `release\win-unpacked\LICENSES.chromium.html:356083` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3089. `release\win-unpacked\LICENSES.chromium.html:356083` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3090. `release\win-unpacked\LICENSES.chromium.html:356115` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3091. `release\win-unpacked\LICENSES.chromium.html:356115` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3092. `release\win-unpacked\LICENSES.chromium.html:356157` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3093. `release\win-unpacked\LICENSES.chromium.html:356157` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3094. `release\win-unpacked\LICENSES.chromium.html:356535` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3095. `release\win-unpacked\LICENSES.chromium.html:356535` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3096. `release\win-unpacked\LICENSES.chromium.html:356748` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3097. `release\win-unpacked\LICENSES.chromium.html:356748` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3098. `release\win-unpacked\LICENSES.chromium.html:356961` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3099. `release\win-unpacked\LICENSES.chromium.html:356961` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3100. `release\win-unpacked\LICENSES.chromium.html:357174` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3101. `release\win-unpacked\LICENSES.chromium.html:357174` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3102. `release\win-unpacked\LICENSES.chromium.html:357387` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3103. `release\win-unpacked\LICENSES.chromium.html:357387` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3104. `release\win-unpacked\LICENSES.chromium.html:357600` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3105. `release\win-unpacked\LICENSES.chromium.html:357600` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3106. `release\win-unpacked\LICENSES.chromium.html:357813` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3107. `release\win-unpacked\LICENSES.chromium.html:357813` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3108. `release\win-unpacked\LICENSES.chromium.html:358026` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3109. `release\win-unpacked\LICENSES.chromium.html:358026` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3110. `release\win-unpacked\LICENSES.chromium.html:358239` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3111. `release\win-unpacked\LICENSES.chromium.html:358239` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3112. `release\win-unpacked\LICENSES.chromium.html:358452` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3113. `release\win-unpacked\LICENSES.chromium.html:358452` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3114. `release\win-unpacked\LICENSES.chromium.html:358665` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3115. `release\win-unpacked\LICENSES.chromium.html:358665` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3116. `release\win-unpacked\LICENSES.chromium.html:358878` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3117. `release\win-unpacked\LICENSES.chromium.html:358878` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3118. `release\win-unpacked\LICENSES.chromium.html:358915` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3119. `release\win-unpacked\LICENSES.chromium.html:358915` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3120. `release\win-unpacked\LICENSES.chromium.html:358972` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3121. `release\win-unpacked\LICENSES.chromium.html:358972` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3122. `release\win-unpacked\LICENSES.chromium.html:359029` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3123. `release\win-unpacked\LICENSES.chromium.html:359029` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3124. `release\win-unpacked\LICENSES.chromium.html:359086` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3125. `release\win-unpacked\LICENSES.chromium.html:359086` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3126. `release\win-unpacked\LICENSES.chromium.html:359143` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3127. `release\win-unpacked\LICENSES.chromium.html:359143` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3128. `release\win-unpacked\LICENSES.chromium.html:359356` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3129. `release\win-unpacked\LICENSES.chromium.html:359356` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3130. `release\win-unpacked\LICENSES.chromium.html:359569` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3131. `release\win-unpacked\LICENSES.chromium.html:359569` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3132. `release\win-unpacked\LICENSES.chromium.html:359626` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3133. `release\win-unpacked\LICENSES.chromium.html:359626` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3134. `release\win-unpacked\LICENSES.chromium.html:359683` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3135. `release\win-unpacked\LICENSES.chromium.html:359683` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3136. `release\win-unpacked\LICENSES.chromium.html:359740` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3137. `release\win-unpacked\LICENSES.chromium.html:359740` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3138. `release\win-unpacked\LICENSES.chromium.html:359772` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3139. `release\win-unpacked\LICENSES.chromium.html:359772` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3140. `release\win-unpacked\LICENSES.chromium.html:359802` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3141. `release\win-unpacked\LICENSES.chromium.html:359802` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3142. `release\win-unpacked\LICENSES.chromium.html:359835` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3143. `release\win-unpacked\LICENSES.chromium.html:359835` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3144. `release\win-unpacked\LICENSES.chromium.html:359869` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3145. `release\win-unpacked\LICENSES.chromium.html:359869` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3146. `release\win-unpacked\LICENSES.chromium.html:359900` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3147. `release\win-unpacked\LICENSES.chromium.html:359900` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3148. `release\win-unpacked\LICENSES.chromium.html:359957` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3149. `release\win-unpacked\LICENSES.chromium.html:359957` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3150. `release\win-unpacked\LICENSES.chromium.html:359998` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3151. `release\win-unpacked\LICENSES.chromium.html:359998` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3152. `release\win-unpacked\LICENSES.chromium.html:360210` — `native-checkbox`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3153. `release\win-unpacked\LICENSES.chromium.html:360210` — `duplicate-implementation`
   - 源码：`<input type="checkbox" hidden>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3154. `src\lan-mobile\src\App.vue:18` — `duplicate-implementation`
   - 源码：`const input = ref<HTMLTextAreaElement | null>(null)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3155. `src\main\providers\antigravity\session-ipc.ts:22` — `duplicate-implementation`
   - 源码：`const input = value as Record<string, unknown>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3156. `src\main\usage\usage-stats-scan.ts:63` — `duplicate-implementation`
   - 源码：`let input = 0`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3157. `src\main\usage\usage-stats-scan.ts:225` — `duplicate-implementation`
   - 源码：`const input = typeof u.input === 'number' && Number.isFinite(u.input) ? Math.max(0, u.input) : 0`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3158. `src\renderer\src\browser\components\BrowserToolbar.vue:116` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3159. `src\renderer\src\editor\file-markdown.ts:38` — `native-checkbox`
   - 源码：`checkbox: ({ checked }) => `<input type="checkbox" disabled${checked ? ' checked' : ''} aria-label="${checked ? '已完成任务' : '未完成任务'}"> ``
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3160. `src\renderer\src\editor\file-markdown.ts:38` — `duplicate-implementation`
   - 源码：`checkbox: ({ checked }) => `<input type="checkbox" disabled${checked ? ' checked' : ''} aria-label="${checked ? '已完成任务' : '未完成任务'}"> ``
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3161. `src\renderer\src\editor\components\FileDocumentPreview.vue:606` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3162. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:19` — `duplicate-implementation`
   - 源码：`const input = ref<HTMLInputElement | null>(null)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3163. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:45` — `duplicate-implementation`
   - 源码：`<input ref="input" :value="query.query" class="text-control-inline file-markdown-search-input" aria-label="查找内容" placeholder="查找" autocomplete="off" spellcheck=`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3164. `src\renderer\src\editor\components\FileMarkdownSearchBar.vue:66` — `duplicate-implementation`
   - 源码：`<input v-model="replacement" class="text-control-inline file-markdown-search-input" aria-label="替换内容" placeholder="替换" autocomplete="off" spellcheck="false">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3165. `src\renderer\src\editor\components\FileRichMarkdownCodeBlock.vue:24` — `duplicate-implementation`
   - 源码：`function select(value: string): void { props.updateAttributes({ language: value || null }); props.editor.commands.focus(undefined, { scrollIntoView: false }) }`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3166. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:13` — `duplicate-implementation`
   - 源码：`const input = ref<HTMLInputElement | null>(null)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3167. `src\renderer\src\editor\components\FileRichMarkdownEmojiPicker.vue:67` — `duplicate-implementation`
   - 源码：`<input ref="input" v-model="query" class="text-control-inline" aria-label="搜索表情" placeholder="搜索表情…" autocomplete="off">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3168. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:18` — `duplicate-implementation`
   - 源码：`const input = ref<HTMLInputElement | null>(null)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3169. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:40` — `duplicate-implementation`
   - 源码：`<label>链接地址<input ref="input" v-model="address" class="text-control-inline" :class="{ 'is-invalid': error !== '' }" :aria-invalid="error !== '' ? 'true' : undef`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3170. `src\renderer\src\editor\components\FileRichMarkdownLinkPopover.vue:41` — `duplicate-implementation`
   - 源码：`<label>显示文字<input v-model="label" class="text-control-inline" placeholder="链接文字" autocomplete="off"></label>`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3171. `src\renderer\src\editor\components\FileSettingsSection.vue:161` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3172. `src\renderer\src\editor\components\FileTablePreview.vue:267` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3173. `src\renderer\src\editor\components\FileTreeView.vue:377` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3174. `src\renderer\src\editor\stores\project-directory.ts:81` — `duplicate-implementation`
   - 源码：`function select(path: string | null): void {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3175. `src\renderer\src\git\stores\git-status.ts:84` — `duplicate-implementation`
   - 源码：`async function select(entry: { readonly path: string; readonly area: GitArea }): Promise<void> {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3176. `src\renderer\src\memory\components\MemoryProfileEditorDialog.vue:183` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3177. `src\renderer\src\memory\components\MemorySettingsSection.vue:256` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3178. `src\renderer\src\memory\components\MemorySettingsSection.vue:268` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3179. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:179` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3180. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:190` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3181. `src\renderer\src\memory\components\MemoryStyleEditorDialog.vue:229` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3182. `src\renderer\src\preferences\components\QuickCommandDialog.vue:158` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3183. `src\renderer\src\preferences\components\QuickCommandsSection.vue:191` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3184. `src\renderer\src\preferences\components\QuickSendSection.vue:103` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3185. `src\renderer\src\projects\stores\project.ts:165` — `duplicate-implementation`
   - 源码：`async function select(path: string, allowInterrupt: boolean, origin: 'user' | 'session' = 'user'): Promise<void> {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3186. `src\renderer\src\providers\components\AuthFlowDialog.vue:130` — `duplicate-implementation`
   - 源码：`const input = root.querySelector<HTMLInputElement>('input:enabled')`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3187. `src\renderer\src\providers\components\AuthFlowDialog.vue:270` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3188. `src\renderer\src\providers\components\ModelSettingsView.vue:500` — `duplicate-implementation`
   - 源码：`<input v-model="query" type="search" placeholder="搜索模型名称、ID 或供应商" class="text-control">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3189. `src\renderer\src\providers\components\ProviderContextWindowSection.vue:202` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3190. `src\renderer\src\providers\components\ProviderContextWindowSection.vue:228` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3191. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:248` — `duplicate-implementation`
   - 源码：`const input = Array.isArray(model.input)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3192. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:450` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3193. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:464` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3194. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:473` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3195. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:493` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3196. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:519` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3197. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:527` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3198. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:560` — `duplicate-implementation`
   - 源码：`<input v-model="modelQuery" type="search" class="text-control" placeholder="模型 ID 或显示名">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3199. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:581` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3200. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:594` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3201. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:635` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3202. `src\renderer\src\providers\components\ProviderDefinitionSection.vue:647` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3203. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:188` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3204. `src\renderer\src\providers\components\ProviderFirstModelPicker.vue:221` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3205. `src\renderer\src\resources\components\McpJsonImport.vue:59` — `duplicate-implementation`
   - 源码：`const select = !allSelected.value`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3206. `src\renderer\src\resources\components\McpServerDetail.vue:35` — `duplicate-implementation`
   - 源码：`<input v-model="query" type="search" class="text-control" placeholder="搜索工具名称" :aria-label="item.name + ' 搜索工具名称'">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3207. `src\renderer\src\resources\components\McpServerEditor.vue:268` — `duplicate-implementation`
   - 源码：`<input id="mcp-name" v-model="form.name" class="text-control"  :disabled="!importDraft && !!editing[scene]" placeholder="my-server" spellcheck="false" :aria-inv`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3208. `src\renderer\src\resources\components\McpServerEditor.vue:277` — `duplicate-implementation`
   - 源码：`<input id="mcp-appId" v-model="form.appId" class="text-control"   placeholder="cli_xxxxx" spellcheck="false" :aria-invalid="!!message('appId')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3209. `src\renderer\src\resources\components\McpServerEditor.vue:285` — `duplicate-implementation`
   - 源码：`<input id="mcp-secret" v-model="form.secret" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="填写应用密钥" spellcheck="fals`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3210. `src\renderer\src\resources\components\McpServerEditor.vue:295` — `duplicate-implementation`
   - 源码：`<input id="mcp-line" v-model="form.line" class="text-control"   placeholder="npx -y example-server" spellcheck="false" :aria-invalid="!!message('line')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3211. `src\renderer\src\resources\components\McpServerEditor.vue:306` — `duplicate-implementation`
   - 源码：`<input class="text-control font-mono" :value="arg" :aria-label="i ? '参数 ' + i : '命令'" @input="updatePart(i, $event)">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3212. `src\renderer\src\resources\components\McpServerEditor.vue:318` — `duplicate-implementation`
   - 源码：`<input id="mcp-url" v-model="form.url" class="text-control"   placeholder="https://example.com/mcp" spellcheck="false" :aria-invalid="!!message('url')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3213. `src\renderer\src\resources\components\McpServerEditor.vue:338` — `duplicate-implementation`
   - 源码：`<input id="mcp-variable" v-model="form.variable" class="text-control"   placeholder="GITHUB_TOKEN" spellcheck="false" :aria-invalid="!!message('variable')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3214. `src\renderer\src\resources\components\McpServerEditor.vue:348` — `duplicate-implementation`
   - 源码：`<input id="mcp-token" v-model="form.token" class="text-control" :type="reveal ? 'text' : 'password'" autocomplete="off"  placeholder="只填写令牌值" spellcheck="false"`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3215. `src\renderer\src\resources\components\McpServerEditor.vue:367` — `duplicate-implementation`
   - 源码：`<input id="mcp-clientId" v-model="form.clientId" class="text-control"   placeholder="" spellcheck="false" :aria-invalid="!!message('clientId')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3216. `src\renderer\src\resources\components\McpServerEditor.vue:375` — `duplicate-implementation`
   - 源码：`<input id="mcp-secretEnv" v-model="form.secretEnv" class="text-control"   placeholder="OAUTH_CLIENT_SECRET" spellcheck="false" :aria-invalid="!!message('secretE`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3217. `src\renderer\src\resources\components\McpServerEditor.vue:384` — `duplicate-implementation`
   - 源码：`<input id="mcp-port" v-model="form.port" class="text-control"   placeholder="1–65535" spellcheck="false" :aria-invalid="!!message('port')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3218. `src\renderer\src\resources\components\McpServerEditor.vue:406` — `duplicate-implementation`
   - 源码：`<input v-model="pair.key" class="text-control" :aria-label="keyLabel + '名称 ' + (i + 1)" placeholder="KEY">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3219. `src\renderer\src\resources\components\McpServerEditor.vue:407` — `duplicate-implementation`
   - 源码：`<input v-model="pair.value" class="text-control" :aria-label="keyLabel + '值 ' + (i + 1)" placeholder="VALUE" autocomplete="off">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3220. `src\renderer\src\resources\components\McpServerEditor.vue:421` — `duplicate-implementation`
   - 源码：`<input id="mcp-cwd" v-model="form.cwd" class="text-control"   placeholder="相对路径以会话目录为基准" spellcheck="false" :aria-invalid="!!message('cwd')">`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3221. `src\renderer\src\resources\components\McpServerEditor.vue:430` — `duplicate-implementation`
   - 源码：`<input id="mcp-description" v-model="form.description" class="text-control"   placeholder="这套工具能做什么" spellcheck="false" :aria-invalid="!!message('description')"`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3222. `src\renderer\src\resources\components\McpServersSection.vue:299` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3223. `src\renderer\src\resources\components\ResourceView.vue:214` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3224. `src\renderer\src\sessions\components\ExtensionDialog.vue:303` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3225. `src\renderer\src\sessions\components\PresentCard.vue:338` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3226. `src\renderer\src\sessions\components\PresentCard.vue:349` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3227. `src\renderer\src\sessions\components\PromptImageMaterials.vue:38` — `duplicate-implementation`
   - 源码：`const input = event.target`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3228. `src\renderer\src\sessions\components\PromptImageMaterials.vue:90` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3229. `src\renderer\src\sessions\components\UsageSessionList.vue:16` — `duplicate-implementation`
   - 源码：`function select(row: UsageSessionRow): void {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3230. `src\renderer\src\sessions\stores\session-view.ts:181` — `duplicate-implementation`
   - 源码：`for (const input of inputs.values()) releaseImages(input.images)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3231. `src\renderer\src\shell\components\PluginListPane.vue:64` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3232. `src\renderer\src\ui\AppRadioGroup.vue:40` — `duplicate-implementation`
   - 源码：`function select(index: number): void {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3233. `src\renderer\src\ui\AppSegmented.vue:59` — `duplicate-implementation`
   - 源码：`function select(index: number): void {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3234. `src\renderer\src\ui\AppSelectList.vue:296` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3235. `src\renderer\src\ui\markdown.ts:59` — `native-checkbox`
   - 源码：`return `<input type="checkbox" disabled${checked ? ' checked' : ''} aria-label="${checked ? '已完成任务' : '未完成任务'}"> ``
   - 提示：→ 自定义 Checkbox 或 Switch
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3236. `src\renderer\src\ui\markdown.ts:59` — `duplicate-implementation`
   - 源码：`return `<input type="checkbox" disabled${checked ? ' checked' : ''} aria-label="${checked ? '已完成任务' : '未完成任务'}"> ``
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3237. `src\renderer\src\workspace\components\WorkspaceTabBar.vue:311` — `duplicate-implementation`
   - 源码：`<input`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3238. `src\renderer\src\workspace\stores\task-workspaces.ts:32` — `duplicate-implementation`
   - 源码：`function select(workspace: WorkspaceContext): void {`
   - 提示：疑似已有「Select」实现，对照 form/select.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3239. `src\sdk-host\memory\tools.ts:216` — `duplicate-implementation`
   - 源码：`const input = await prepare(lease)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3240. `src\sdk-host\projection\message-projection.ts:148` — `duplicate-implementation`
   - 源码：`const input = readCount(value.input)`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3241. `src\sdk-host\sub-agent\delegation-extension.ts:391` — `duplicate-implementation`
   - 源码：`const input = typeof record.input === 'number' && isCount(record.input) ? record.input : null`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3242. `src\sdk-host\sub-agent\write-guard.ts:43` — `duplicate-implementation`
   - 源码：`const input = event.input as { readonly path?: unknown }`
   - 提示：疑似已有「Input」实现，对照 form/input.md（form）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### navigation（1）

1. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:473` — `duplicate-implementation`
   - 源码：`const topBar = `${sourceChip(sc.source)}<div class="o2-mtop">`
   - 提示：疑似已有「TopBar」实现，对照 navigation/top-bar.md（navigation）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### overlays（127）

1. `docs\项目地图.html:1226` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2. `docs\项目地图.html:1227` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3. `docs\项目地图.html:1228` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
4. `docs\项目地图.html:1229` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
5. `docs\项目地图.html:1230` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
6. `docs\项目地图.html:1246` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
7. `docs\项目地图.html:1247` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
8. `docs\项目地图.html:1248` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
9. `docs\项目地图.html:1249` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
10. `docs\项目地图.html:1250` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
11. `docs\项目地图.html:1264` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-in" title="放大">＋</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
12. `docs\项目地图.html:1265` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-out" title="缩小">－</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
13. `docs\项目地图.html:1266` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="zoom-reset" title="100%">1:1</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
14. `docs\项目地图.html:1267` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="fit" title="适应视口">⊡</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
15. `docs\项目地图.html:1268` — `native-title`
   - 源码：`<button type="button" class="tool-btn" data-tool="reset-layout" title="恢复默认布局">⟲</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
16. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:247` — `native-title`
   - 源码：`return `${pre}<span class="mention channel${c.archived ? ' archived' : ''}" title="${esc(tip)}">@#${name}</span>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
17. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:257` — `native-title`
   - 源码：`return `${pre}<span class="mention" title="${esc(m.name)} · ${esc(statusLabel(m.status))}">@${name}</span>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
18. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:262` — `native-title`
   - 源码：`return `${pre}<span class="mention" title="${esc(tip)}">@${name}</span>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
19. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:279` — `native-title`
   - 源码：`return `${pre}<button type="button" class="ref seq-ref" data-seq-ref="${seq}" data-ov-seq="${seq}" data-testid="swarm-seq-ref" title="${esc(tip)}">#${seq}</butt`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
20. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:966` — `native-title`
   - 源码：``aria-pressed="${hidden ? 'false' : 'true'}" title="${esc(tip)}">` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
21. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1029` — `native-title`
   - 源码：``aria-selected="${sel}" tabindex="${sel ? 0 : -1}" title="${esc(tip)}" data-testid="swarm-channel-tab">${label}</button>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
22. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1117` — `native-title`
   - 源码：``<span class="sys-text" title="${esc(`#${m.seq} · ${m.agent} · ${fmtFull(t)}`)}">${esc(text)}</span>` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
23. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1148` — `native-title`
   - 源码：`<time class="ts" datetime="${dt}" title="${tsTitle}">#${m.seq} · ${esc(fmtClock(t))}</time>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
24. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:1734` — `native-title`
   - 源码：`<span class="ts" title="${esc(`#${current.seq} · ${fmtFull(msgMs(current))}`)}">${esc(fmtClock(msgMs(current)))}</span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
25. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2638` — `native-title`
   - 源码：`$('raw-meta').innerHTML = `<span class="path" title="${esc(path)}"><span dir="ltr">${esc(path)}</span></span>` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
26. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2935` — `native-title`
   - 源码：`status = `<span class="ov-who" title="${esc(`${n.name} · ${n.conversation_id}`)}">◉ ${esc(n.name)}</span>` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
27. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2936` — `native-title`
   - 源码：`(label ? `<span class="badge ${esc(s.narratorState)}" data-testid="swarm-overview-badge" title="${esc(tip)}">${esc(label)}</span>` : '') +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
28. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2937` — `native-title`
   - 源码：`(stale ? `<span class="badge stale" data-testid="swarm-overview-stale" title="${esc(`${plural(lag, 'post')} since the view was updated`)}">stale</span>` : '') +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
29. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2939` — `native-title`
   - 源码：``<span class="ov-fresh" data-testid="swarm-overview-freshness" title="${esc(`Narrator read up to #${read} of ${s.head}`)}">` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
30. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:2950` — `native-title`
   - 源码：`return `<div class="ov-sys ${esc(it.kind)}" role="listitem" data-testid="swarm-overview-system-item" title="${esc(it.detail || '')}">` +`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
31. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:163` — `native-title`
   - 源码：`return `<span class="o2-wchip bee" title="@${esc(n)}">${spriteTag(n, st)}<span>${esc(n)}</span></span>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
32. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:171` — `native-title`
   - 源码：`return `<span class="o2-tprog" title="${esc(lbl)} done"><span class="o2-tpbar"><i style="width:${pct}%"></i></span><span>${esc(lbl)}</span></span>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
33. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:217` — `native-title`
   - 源码：`? `<p class="o2-runnote o2-live" data-testid="swarm-running-activity" title="${esc(liveTip(lm.live) + extra)}">${liveText(lm.live)}</p>``
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
34. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:218` — `native-title`
   - 源码：`: (note ? `<p class="o2-runnote" title="${esc(w.note||note)}">${esc(note)}</p>` : '');`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
35. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:298` — `native-title`
   - 源码：`<div class="o2-rstage"><img class="o2-rnow" src="${esc(F[F.length-1].src)}" alt=""><img class="o2-rimg" src="${esc(f.src)}" alt="${esc(f.cap)}"><i class="o2-rli`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
36. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:416` — `native-title`
   - 源码：`return `<div class="o2-src ${esc(src.state||'')}" data-testid="swarm-source" title="${esc(tip)}"><i aria-hidden="true"></i>${esc(text)}</div>`;`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
37. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:423` — `native-title`
   - 源码：`<div class="o2-sttop"><span class="o2-stdot" aria-hidden="true"></span><b>Swarm stalled — no agents working</b><button type="button" class="o2-sttag" data-ov-se`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
38. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:444` — `native-title`
   - 源码：`if(x.owner) tags.push(`<span class="o2-mtag" data-testid="swarm-member-owner" title="${esc(`Runs on ${x.owner.label}`)}">${esc(x.owner.label.includes('@') ? x.o`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
39. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:452` — `native-title`
   - 源码：`if(lbl) tags.push(`<span class="o2-mtag" data-testid="swarm-member-workspace" title="${esc(tip)}">${esc(lbl)}</span>`);`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
40. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:528` — `native-title`
   - 源码：`? `<div class="o2-mnow o2-mact ${esc(live.kind)}" data-testid="swarm-member-activity" title="${esc(liveTip(live))}">${liveText(live)}</div>``
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
41. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:632` — `native-title`
   - 源码：`const allTile = `<button class="o2-m all ${who?'':'on'}" aria-pressed="${!who}" title="All workers" data-o2who=""><span class="o2-tile sm all bees">${swarmArt}<`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
42. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:635` — `native-title`
   - 源码：`<div class="o2-lead">${tile('coordinator','lg')}<div class="o2-lb"><b>${ui('lead')}</b>${lead.live && !sc.finished ? `<p class="o2-live" title="${esc(liveTip(le`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
43. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:636` — `native-title`
   - 源码：`${crew.length ? `<div class="o2-crew" role="group" aria-label="Filter by worker">${allTile}${shown.map(([n,x])=>`<button class="o2-m ${sc.finished?'':x.status} `
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
44. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1340` — `native-title`
   - 源码：``<button type="button" class="icon-btn" data-hvx title="Close" aria-label="Close"><svg class="icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
45. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1342` — `native-title`
   - 源码：`return `<li><button type="button" class="hv-row" data-n="${esc(n)}" title="Open @${esc(n)}"><img src="${beeImg(n)}" alt="" width="44" height="36"><span class="h`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
46. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1364` — `native-title`
   - 源码：`el.innerHTML = `<div class="pane embedded"><div class="o2 hv"><div class="hv-bar"><div class="hv-sum" hidden></div><div class="btn-group hv-zoom" role="group" a`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
47. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:40` — `native-title`
   - 源码：`<span id="live" class="live" role="status" title="Updates automatically" data-testid="swarm-live">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
48. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:87` — `native-title`
   - 源码：`<button id="f-toggle" type="button" class="icon-btn filter-toggle" aria-expanded="false" aria-controls="filters" title="Filters" aria-label="Filters" data-testi`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
49. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:96` — `native-title`
   - 源码：`<span class="select"><select id="f-agent" aria-label="Filter by poster" title="Show posts by one member"><option value="">From anyone</option></select></span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
50. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:97` — `native-title`
   - 源码：`<span class="select"><select id="f-mention" aria-label="Filter by recipient" title="Show posts that call on one member"><option value="">To anyone</option></sel`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
51. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:98` — `native-title`
   - 源码：`<span id="f-channel-wrap" class="select hidden"><select id="f-channel" aria-label="Filter by channel" title="Show posts in one channel" data-testid="swarm-chann`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
52. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:100` — `native-title`
   - 源码：`<label class="switch" title="Keep the newest post in view">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
53. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:123` — `native-title`
   - 源码：`<button id="replay-start" type="button" class="icon-btn" title="Jump to start" aria-label="Jump to start">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
54. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:126` — `native-title`
   - 源码：`<button id="replay-back" type="button" class="icon-btn" title="Previous post (←)" aria-label="Previous post">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
55. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:129` — `native-title`
   - 源码：`<button id="replay-play" type="button" class="icon-btn play" title="Play / pause replay (space)" aria-label="Play replay" data-testid="swarm-replay-play"></butt`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
56. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:130` — `native-title`
   - 源码：`<button id="replay-fwd" type="button" class="icon-btn" title="Next post (→)" aria-label="Next post">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
57. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:134` — `native-title`
   - 源码：`<input id="replay-slider" class="slider" type="range" min="0" max="0" value="0" aria-label="Replay position" title="Scrub through board posts">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
58. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:135` — `native-title`
   - 源码：`<button id="replay-live" type="button" class="pill-btn on" title="Show everything and follow live" aria-pressed="true"><span class="live-dot" aria-hidden="true"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
59. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:141` — `native-title`
   - 源码：`<button type="button" id="gview-hive" data-gview="hive" class="gview-btn on" aria-pressed="true" title="Threads as cells, with each worker where it works">Hive<`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
60. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:142` — `native-title`
   - 源码：`<button type="button" id="gview-mentions" data-gview="mentions" class="gview-btn" aria-pressed="false" title="Who @mentions whom">Mentions</button>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
61. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:144` — `native-title`
   - 源码：`<label class="switch" title="Hide killed and inactive members from the graph">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
62. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:147` — `native-title`
   - 源码：`<label class="switch" title="Draw @all as an edge to every member">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
63. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:150` — `native-title`
   - 源码：`<span class="select sm"><select id="replay-timing" aria-label="Replay pacing" title="Replay pacing">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
64. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:154` — `native-title`
   - 源码：`<span class="select sm"><select id="replay-speed" aria-label="Replay speed" title="Replay speed">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
65. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:161` — `native-title`
   - 源码：`<button id="graph-export-gif" type="button" class="ghost-btn sm export-gif-btn" title="Export graph replay as an animated GIF" data-testid="swarm-graph-export-g`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
66. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:186` — `native-title`
   - 源码：`<button id="raw-copy" type="button" class="ghost-btn" title="Copy to clipboard" data-testid="swarm-raw-copy">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
67. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\index.html:221` — `native-title`
   - 源码：`<button id="gif-modal-close" type="button" class="icon-btn" aria-label="Close preview" title="Close" data-testid="swarm-gif-modal-close">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
68. `src\renderer\src\browser\components\BrowserView.vue:383` — `native-title`
   - 源码：`<AlertDialog :open="confirmCapture" title="重新截图会丢弃现有批注" description="当前截图的批注尚未交付，重新截图后不可恢复。" detail="" confirm-label="丢弃并截图" @cancel="confirmCapture = false" @c`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
69. `src\renderer\src\browser\components\BrowserView.vue:383` — `duplicate-implementation`
   - 源码：`<AlertDialog :open="confirmCapture" title="重新截图会丢弃现有批注" description="当前截图的批注尚未交付，重新截图后不可恢复。" detail="" confirm-label="丢弃并截图" @cancel="confirmCapture = false" @c`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
70. `src\renderer\src\editor\file-markdown.ts:35` — `native-title`
   - 源码：`return `<button type="button" class="markdown-link" data-link-kind="${classifyLinkKind(target)}" data-link-target="${escapeHtml(target)}" title="${escapeHtml(ta`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
71. `src\renderer\src\editor\components\FileDocumentPreview.vue:636` — `native-title`
   - 源码：`title="适应视口宽度"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
72. `src\renderer\src\editor\components\FileEditorView.vue:196` — `native-title`
   - 源码：`<span v-if="isSpreadsheet" class="file-editor-badge is-spreadsheet" role="status" title="电子表格仅提供只读网格与多工作表查看">只读 · 电子表格</span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
73. `src\renderer\src\editor\components\FileEditorView.vue:197` — `native-title`
   - 源码：`<span v-if="pdfContent" class="file-editor-badge is-document" role="status" title="PDF 文档仅提供只读预览">只读 · PDF 文档</span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
74. `src\renderer\src\editor\components\FileEditorView.vue:198` — `native-title`
   - 源码：`<span v-if="docxContent" class="file-editor-badge is-document" role="status" title="Word 文档仅提供只读排版预览">只读 · Word 文档</span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
75. `src\renderer\src\editor\components\FileEditorView.vue:199` — `native-title`
   - 源码：`<span v-if="docContent" class="file-editor-badge is-document" role="status" title="旧版 Word 文档仅提供结构化文本只读预览">只读 · Word 旧版</span>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
76. `src\renderer\src\editor\components\FileEditorView.vue:312` — `native-title`
   - 源码：`<AlertDialog :open="conflictDialog" title="文件已在磁盘上被修改" description="保存前检测到磁盘内容与打开时不同。覆盖保存会丢弃磁盘上的外部修改；取消则保留当前编辑，下次保存会再次提示。" :detail="record?.path ?? ''" confirm-`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
77. `src\renderer\src\editor\components\FileEditorView.vue:312` — `duplicate-implementation`
   - 源码：`<AlertDialog :open="conflictDialog" title="文件已在磁盘上被修改" description="保存前检测到磁盘内容与打开时不同。覆盖保存会丢弃磁盘上的外部修改；取消则保留当前编辑，下次保存会再次提示。" :detail="record?.path ?? ''" confirm-`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
78. `src\renderer\src\editor\components\FileHtmlPreview.vue:120` — `native-title`
   - 源码：`title="HTML 文件页面"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
79. `src\renderer\src\editor\components\FileTablePreview.vue:262` — `native-title`
   - 源码：`<span v-if="currentSheet?.truncated" class="file-table-badge is-truncated" title="避免过大 DOM 阻塞，仅读取并展示前 1000 行">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
80. `src\renderer\src\editor\components\FileTreeMenu.vue:408` — `native-title`
   - 源码：`title="移至系统废纸篓"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
81. `src\renderer\src\editor\components\FileTreeView.vue:483` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
82. `src\renderer\src\git\components\GitPanel.vue:424` — `native-title`
   - 源码：`title="⌘/Ctrl + Enter 提交"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
83. `src\renderer\src\git\components\GitPanel.vue:612` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
84. `src\renderer\src\git\components\GitSettingsSection.vue:583` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
85. `src\renderer\src\git\components\GitSettingsSection.vue:585` — `native-title`
   - 源码：`title="这些工作树还有未提交的改动"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
86. `src\renderer\src\lan-remote\components\LanRemoteSettingsSection.vue:235` — `native-title`
   - 源码：`<AlertDialog :open="revokeDevice !== null" title="撤销设备连接" description="该设备会立即断开，重新扫码即可再次连接。" detail="电脑上的会话与正在执行的任务不会被删除或停止。" confirm-label="撤销连接" @confirm="rev`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
87. `src\renderer\src\lan-remote\components\LanRemoteSettingsSection.vue:235` — `duplicate-implementation`
   - 源码：`<AlertDialog :open="revokeDevice !== null" title="撤销设备连接" description="该设备会立即断开，重新扫码即可再次连接。" detail="电脑上的会话与正在执行的任务不会被删除或停止。" confirm-label="撤销连接" @confirm="rev`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
88. `src\renderer\src\preferences\components\QuickCommandMenu.vue:320` — `native-title`
   - 源码：`title="结束全部终端及其中的进程（含其他项目）"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
89. `src\renderer\src\preferences\components\QuickCommandsSection.vue:280` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
90. `src\renderer\src\providers\components\ModelSettingsView.vue:649` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
91. `src\renderer\src\providers\components\ModelSettingsView.vue:651` — `native-title`
   - 源码：`title="删除已保存的凭据？"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
92. `src\renderer\src\providers\components\ModelSettingsView.vue:658` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
93. `src\renderer\src\providers\components\ModelSettingsView.vue:660` — `native-title`
   - 源码：`title="删除自定义供应商"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
94. `src\renderer\src\resources\components\McpServersSection.vue:411` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
95. `src\renderer\src\sessions\components\BackgroundTasksBar.vue:342` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
96. `src\renderer\src\sessions\components\ChatMessageItem.vue:495` — `native-title`
   - 源码：`title="按客户端事件计时；生成中更新，消息结束、事件配对中断或 Agent 收敛时固定；历史无记录不推算。"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
97. `src\renderer\src\sessions\components\ChatMessageItem.vue:500` — `native-title`
   - 源码：`title="从提交到本轮结束（含工具执行与等待），按客户端事件计时；历史轮次无记录。"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
98. `src\renderer\src\sessions\components\ChatMessageItem.vue:505` — `native-title`
   - 源码：`title="本次模型调用的输入 / 输出 tokens；由模型上报，未上报或全零不显示。"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
99. `src\renderer\src\sessions\components\ChatMessageItem.vue:510` — `native-title`
   - 源码：`title="单轮缓存命中率：缓存读 /（输入 + 缓存读 + 缓存写），本次模型调用；没有缓存活动按 0.0% 呈现。"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
100. `src\renderer\src\sessions\components\PromptComposer.vue:2081` — `native-title`
   - 源码：`title="展开被收起的插件请求"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
101. `src\renderer\src\sessions\components\PromptComposer.vue:2093` — `native-title`
   - 源码：`title="点击查看本会话用量明细"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
102. `src\renderer\src\sessions\components\PromptComposer.vue:2112` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
103. `src\renderer\src\sessions\components\PromptComposer.vue:2114` — `native-title`
   - 源码：`title="结束原运行并恢复输入？"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
104. `src\renderer\src\sessions\components\ToolCard.vue:427` — `native-title`
   - 源码：`<AppButton v-if="execution.argsText !== null" variant="compact" title="复制当前已加载参数" @click="copyTarget('args', execution.argsText)">{{ copyLabel('args') }}</AppBu`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
105. `src\renderer\src\sessions\components\ToolCard.vue:441` — `native-title`
   - 源码：`<AppButton variant="compact" title="复制当前已加载结果" @click="copyTarget('text', execution.text)">{{ copyLabel('text') }}</AppButton>`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
106. `src\renderer\src\sessions\components\UsageDetailDialog.vue:278` — `native-title`
   - 源码：`title="委派子代理产生的独立模型调用：不计入上方父会话累计">`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
107. `src\renderer\src\sessions\components\UsageDetailDialog.vue:287` — `native-title`
   - 源码：`title="上一轮模型调用的平均速率：按模型上报的输出 token 与生成时长计算"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
108. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:122` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
109. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:123` — `native-title`
   - 源码：`:open="mergeDialogOpen" title="将任务改动合入原工作区？"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
110. `src\renderer\src\sessions\components\WorktreeTaskBanner.vue:176` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
111. `src\renderer\src\shell\components\AppDialogHost.vue:131` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
112. `src\renderer\src\shell\components\AppDialogHost.vue:147` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
113. `src\renderer\src\shell\components\AppDialogHost.vue:149` — `native-title`
   - 源码：`title="从项目列表移除？"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
114. `src\renderer\src\shell\components\AppDialogHost.vue:158` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
115. `src\renderer\src\shell\components\AppDialogHost.vue:169` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
116. `src\renderer\src\shell\components\AppDialogHost.vue:190` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
117. `src\renderer\src\shell\components\AppTitleBar.vue:259` — `native-title`
   - 源码：`title="返回对话"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
118. `src\renderer\src\ui\AlertDialog.vue:44` — `raw-confirm`
   - 源码：`function confirm(): void {`
   - 提示：→ 可撤销 Toast 或 Confirm Dialog
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
119. `src\renderer\src\ui\AppTooltip.vue:38` — `duplicate-implementation`
   - 源码：`const floating = computed(() => props.mode === 'floating')`
   - 提示：疑似已有「Floating」实现，对照 overlays/floating-panel.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
120. `src\renderer\src\ui\markdown.ts:53` — `native-title`
   - 源码：`return `<button type="button" class="markdown-link" data-markdown-link="${escapeHtml(href)}" title="${escapeHtml(`复制链接地址：${href}`)}">${this.parser.parseInline(t`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
121. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:217` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
122. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:219` — `native-title`
   - 源码：`title="关闭全部终端"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
123. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:227` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
124. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:229` — `native-title`
   - 源码：`title="结束旧版本守护进程"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
125. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:237` — `duplicate-implementation`
   - 源码：`<AlertDialog`
   - 提示：疑似已有「AlertDialog」实现，对照 overlays/alert-dialog.md（overlays）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
126. `src\renderer\src\workspace\components\TerminalSettingsSection.vue:239` — `native-title`
   - 源码：`title="停止守护进程"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
127. `src\renderer\src\workspace\components\WorkspaceTabBar.vue:400` — `native-title`
   - 源码：`title="快捷命令"`
   - 提示：→ 统一样式 Tooltip
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### feedback（1）

1. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\app.js:3160` — `duplicate-implementation`
   - 源码：`function toast(msg) {`
   - 提示：疑似已有「Toast」实现，对照 feedback/toast.md（feedback）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### data-display（15）

1. `docs\项目地图.html:1903` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
2. `docs\项目地图.html:1918` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
3. `docs\项目地图.html:1938` — `duplicate-implementation`
   - 源码：`const card = element('div', 'boundary-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
4. `docs\项目地图.html:1953` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
5. `docs\项目地图.html:1970` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
6. `docs\项目地图.html:1985` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
7. `docs\项目地图.html:2020` — `duplicate-implementation`
   - 源码：`const card = element('div', 'detail-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
8. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:639` — `duplicate-implementation`
   - 源码：`const card = it => { const c=itemCopy(it.id, it.title, it.line, it.full);`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
9. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\hive.js:1336` — `duplicate-implementation`
   - 源码：`const card = root.querySelector('.hv-card');`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
10. `release\pi-desk-0.1.0-win-x64\data\agent\cache\antigravity-acp\agy\builtin\plugins\swarm\sidecars\swarm_board\main.mjs:570` — `duplicate-implementation`
   - 源码：`const tag = body.indexOf(SYSTEM_MSG_TAG);`
   - 提示：疑似已有「Tag」实现，对照 data-display/tag.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
11. `src\main\browser\element-picker.ts:38` — `duplicate-implementation`
   - 源码：`const tag = /^[a-z][a-z0-9-]*$/.test(element.localName) ? element.localName : 'element';`
   - 提示：疑似已有「Tag」实现，对照 data-display/tag.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
12. `src\renderer\src\editor\file-markdown.ts:71` — `duplicate-implementation`
   - 源码：`const tag = /^<(\x2f?)(details|pre|code)\b/i.exec(value)`
   - 提示：疑似已有「Tag」实现，对照 data-display/tag.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
13. `src\renderer\src\editor\file-rich-markdown-details.ts:29` — `duplicate-implementation`
   - 源码：`const tag = /^<(\/?)(details|pre|code)\b/i.exec(value)`
   - 提示：疑似已有「Tag」实现，对照 data-display/tag.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
14. `src\renderer\src\sessions\components\ChatMessageItem.vue:178` — `duplicate-implementation`
   - 源码：`const card = block.execution?.card ?? null`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认
15. `src\sdk-host\present-card-extension.ts:217` — `duplicate-implementation`
   - 源码：`const card = buildCard(params, memoryEnabled)`
   - 提示：疑似已有「Card」实现，对照 data-display/card.md（data-display）确认规范
   - 判定：[ ] 真问题　[ ] 误报　[ ] 需人工确认

### domain（0）

（无命中）

## 二、语义判据复核（脚本无法判定，必须逐项核对）

### A. 依赖契约

- [ ] 组合组件（TopBar / CollapsibleSidebar / ModalDialog / Drawer / Popover）是否内联了 Button/Input/Select/Tag 的样式实现，而非 import 或插槽复用？
- [ ] 是否存在与索引同名但自行实现的组件（duplicate-implementation 命中需逐条确认是否为同一职责）？
- [ ] 原子组件是否分布在多个平行实现中（同一按钮/输入框出现两套以上样式定义）？

### B. 变体选择

- [ ] 取消按钮是否为 secondary，不可逆确认是否为 danger？
- [ ] 纯计数是否误用 Tag（应使用内联 tabular-nums 徽标）？
- [ ] 选项 <= 4 是否被藏进下拉而非 Segmented Control 平铺？
- [ ] 原生 <select>/checkbox/radio/date/range 是否已有对应自定义组件却仍裸写？

### C. 弹层选型

- [ ] 单字段或可逆操作是否误用 Modal（应为 Popover 或 直接执行 + Undo Toast）？
- [ ] 多字段长表单是否误用 Popover（应为 Drawer）？
- [ ] 需要对照主画布的任务是否用了阻断式 Modal（应为 Drawer / Floating Panel / Inspector）？
- [ ] 是否存在 Modal 嵌套 Modal，或 Drawer 内再弹 Modal？

### D. 规范复用

- [ ] 是否硬编码色值代替语义 Token（--accent / --bg-elevated 等）？
- [ ] 毛玻璃材质是否侵入内容层或出现玻璃叠玻璃？
- [ ] 是否缺少 prefers-reduced-motion / prefers-reduced-transparency 降级？
- [ ] 弹层是否 Teleport 到 body，焦点是否打开移入、关闭归还？
- [ ] 高危确认默认焦点是否在安全侧，文案是否说明具体后果？

### E. 组件契约合规（项目自带自定义组件逐个核对）

- [ ] 定位每个 duplicate-implementation 命中及原生控件上游封装的项目自定义组件实现。
- [ ] 色彩：是否只用语义 Token 结构且不硬编码色值？（具体色值/品牌色/明暗配色可跟项目绑定，不算偏差）
- [ ] 字体：字号阶梯、字重层级、等宽数字 tabular-nums 是否与 skill 一致？（字体族与正文字号可项目化）
- [ ] 几何：尺寸档、圆角公式、44px 热区、间距节奏是否与 skill 一致？（此项不可项目化）
- [ ] 状态：hover / focus-visible / active / disabled / loading 是否齐全，加载态是否锁定宽度？（不可项目化）
- [ ] 交互与无障碍：键盘行为、aria-label、焦点闭环是否齐备，是否禁用原生 title？（不可项目化）
- [ ] 动效：曲线与时档、prefers-reduced-motion 降级是否一致？（不可项目化）
- [ ] 选型与变体：语义选择边界是否符合（取消=secondary、不可逆=danger 等）？（不可项目化）
- [ ] 判定：仅当偏差全部落在「色彩具体值 / 字体族 / 正文字号」三项可项目化维度时才判合规，其余任一维偏差即不合规。

## 三、结论与证据

## 审查结论（逐条填写，禁止空泛结论）

- **[轴或判据名称]**（证据来源：源码 / 未检查）
  - **覆盖范围**：涉及的文件、行号或状态
  - **发现与依据**：具体问题，引用命中行或样式定义
  - **已改项 / 推荐动作**：最小精准改动（标注保留项）
  - **未检查限制**：因无运行授权或缺少截图而无法确认的部分

## 停止准则

- 审查只读，不修改目标项目；修复须另起一轮并获授权。
- 无运行授权时不宣称已验证渲染、字体加载或响应式表现。
- 未命中的判据不等于通过，须标注「未检查」而非默认合规。
