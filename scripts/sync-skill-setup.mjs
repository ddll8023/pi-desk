/**
 * 同步 pi-skill-setup 的跨平台规则模板：直接复制维护电脑的全局规则，并删除 assets 下不再携带的文件。
 *
 * 只写目标技能目录：不读项目配置、不运行宿主、不部署到任何 agentDir，也不触碰记忆库或凭据。
 * `--check` 只比对并报告差异，不写文件也不删除；默认模式才写入与清理。
 * 目标目录由 `PI_SKILL_SETUP_DIR` 覆盖，源文件由 `PI_AGENTS_SOURCE` 覆盖，默认分别为
 * `~/.agents/skills/pi-skill-setup` 与 `~/.agents/AGENTS.md`。
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join, resolve, sep } from 'node:path'

const check = process.argv.includes('--check')
const skillDir = resolve(process.env.PI_SKILL_SETUP_DIR ?? join(homedir(), '.agents/skills/pi-skill-setup'))
const sourcePath = resolve(process.env.PI_AGENTS_SOURCE ?? join(homedir(), '.agents/AGENTS.md'))
const assets = join(skillDir, 'assets')
const TEMPLATE_NAME = 'AGENTS.md'

function fail(message) {
  console.error(`[skill-setup] ${message}`)
  process.exit(1)
}

/** 模板与维护源逐字一致；检查模式只报告差异。 */
function writeIfChanged(name, content) {
  const path = join(assets, name)
  const current = existsSync(path) ? readFileSync(path, 'utf8') : null
  if (current === content) {
    console.log(`unchanged assets/${name}`)
    return
  }
  if (check) {
    console.log(`drift assets/${name}`)
    return
  }
  mkdirSync(assets, { recursive: true })
  writeFileSync(path, content, 'utf8')
  console.log(`wrote assets/${name}`)
}

/** 只清理 assets 名单外条目，并拒绝越过技能目录的写入。 */
function pruneAssets() {
  if (!existsSync(assets)) return
  for (const entry of readdirSync(assets, { withFileTypes: true })) {
    if (entry.name === TEMPLATE_NAME) continue
    const path = join(assets, entry.name)
    if (!resolve(path).startsWith(`${assets}${sep}`)) fail(`拒绝清理技能目录之外的路径：${path}`)
    if (check) {
      console.log(`would remove assets/${entry.name}`)
      continue
    }
    rmSync(path, { recursive: true, force: true })
    console.log(`removed assets/${entry.name}`)
  }
}

/** 技能目录根只保留正文与 assets；macOS 的目录元数据不随包分发。 */
function pruneSkillRoot() {
  const path = join(skillDir, '.DS_Store')
  if (!existsSync(path)) return
  if (check) {
    console.log('would remove .DS_Store')
    return
  }
  rmSync(path, { force: true })
  console.log('removed .DS_Store')
}

if (!existsSync(sourcePath)) fail(`找不到维护电脑的全局规则：${sourcePath}`)
writeIfChanged(TEMPLATE_NAME, readFileSync(sourcePath, 'utf8'))
pruneAssets()
pruneSkillRoot()
