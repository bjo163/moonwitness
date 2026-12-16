/**
 * Persistence for the dev lifecycle.
 *
 * Layout:
 *   .dev/config.json        active plan pointer
 *   .dev/plans/<id>.json    plan packets (machine validated)
 *   .dev/brain/<slug>.md    notes (human written, frontmatter indexed)
 *
 * Files are written atomically so an interrupted run cannot corrupt state.
 */

import fs from "node:fs"
import path from "node:path"

import type {
  BrainNote,
  DevConfig,
  DevPaths,
  Frontmatter,
  PlanPacket,
} from "./types.js"

export const DEV_DIR = ".dev"
export const PLANS_DIR = path.join(DEV_DIR, "plans")
export const BRAIN_DIR = path.join(DEV_DIR, "brain")
export const CONFIG_FILE = path.join(DEV_DIR, "config.json")

export function devPaths(rootDir: string): DevPaths {
  return {
    root: rootDir,
    dev: path.join(rootDir, DEV_DIR),
    plans: path.join(rootDir, PLANS_DIR),
    brain: path.join(rootDir, BRAIN_DIR),
    config: path.join(rootDir, CONFIG_FILE),
  }
}

export function ensureDevLayout(rootDir: string): DevPaths {
  const paths = devPaths(rootDir)
  fs.mkdirSync(paths.plans, { recursive: true })
  fs.mkdirSync(paths.brain, { recursive: true })
  if (!fs.existsSync(paths.config)) {
    writeJson(paths.config, { schema_version: 1, active_plan_id: null })
  }
  return paths
}

export function isInitialized(rootDir: string): boolean {
  return fs.existsSync(path.join(rootDir, DEV_DIR))
}

export function writeFileAtomic(filePath: string, content: string): void {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  const temporary = `${filePath}.tmp-${process.pid}`
  fs.writeFileSync(temporary, content, "utf8")
  fs.renameSync(temporary, filePath)
}

export function writeJson(filePath: string, value: unknown): void {
  writeFileAtomic(filePath, `${JSON.stringify(value, null, 2)}\n`)
}

export function readJson(filePath: string): unknown {
  if (!fs.existsSync(filePath)) return null
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown
  } catch {
    return null
  }
}

export function readConfig(rootDir: string): DevConfig {
  const stored = readJson(path.join(rootDir, CONFIG_FILE)) as DevConfig | null
  return stored ?? {
    schema_version: 1,
    active_plan_id: null,
  }
}

export function writeConfig(rootDir: string, config: DevConfig): void {
  writeJson(path.join(rootDir, CONFIG_FILE), config)
}

export function setActivePlan(rootDir: string, planId: string): DevConfig {
  const config = readConfig(rootDir)
  config.active_plan_id = planId
  writeConfig(rootDir, config)
  return config
}

export function planPath(rootDir: string, planId: string): string {
  return path.join(rootDir, PLANS_DIR, `${planId}.json`)
}

export function listPlans(rootDir: string): string[] {
  const directory = path.join(rootDir, PLANS_DIR)
  if (!fs.existsSync(directory)) return []
  return fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(".json"))
    .map((name) => name.replace(/\.json$/, ""))
    .sort()
}

export function readPlan(rootDir: string, planId: string): PlanPacket | null {
  return readJson(planPath(rootDir, planId)) as PlanPacket | null
}

export function writePlan(rootDir: string, plan: PlanPacket): void {
  writeJson(planPath(rootDir, plan.packet_id), plan)
}

export function listBrainNotes(rootDir: string): string[] {
  const directory = path.join(rootDir, BRAIN_DIR)
  if (!fs.existsSync(directory)) return []
  return fs
    .readdirSync(directory)
    .filter((name) => name.endsWith(".md"))
    .map((name) => name.replace(/\.md$/, ""))
    .sort()
}

export function brainPath(rootDir: string, slug: string): string {
  return path.join(rootDir, BRAIN_DIR, `${slug}.md`)
}

export function readBrainNote(rootDir: string, slug: string): BrainNote | null {
  const filePath = brainPath(rootDir, slug)
  if (!fs.existsSync(filePath)) return null
  const raw = fs.readFileSync(filePath, "utf8")
  const parsed = parseFrontmatter(raw)
  return { slug, ...parsed, body: parsed.body }
}

/**
 * Parse a leading `---` delimited YAML-ish frontmatter block. Only scalar
 * `key: value` pairs are supported; that is enough for note indexing.
 */
export function parseFrontmatter(raw: string): Frontmatter {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw)
  if (!match) return { attributes: {}, body: raw.trim() }

  const attributes: Record<string, string> = {}
  for (const line of match[1]!.split(/\r?\n/)) {
    const separator = line.indexOf(":")
    if (separator === -1) continue
    const key = line.slice(0, separator).trim()
    const value = line.slice(separator + 1).trim().replace(/^["']|["']$/g, "")
    if (key) attributes[key] = value
  }

  return { attributes, body: match[2]!.trim() }
}

/** The attributes and body written into a brain note. */
export interface BrainNoteDraft {
  attributes?: Record<string, string>
  body?: string
}

export function writeBrainNote(
  rootDir: string,
  slug: string,
  { attributes = {}, body = "" }: BrainNoteDraft,
): void {
  const header = Object.entries(attributes)
    .map(([key, value]) => `${key}: ${value}`)
    .join("\n")
  const content = `---\n${header}\n---\n\n${body.trim()}\n`
  writeFileAtomic(brainPath(rootDir, slug), content)
}

/**
 * Build a stable, readable identifier for a plan.
 */
export function slugify(value: unknown): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
}

export function uniquePlanId(rootDir: string, title: string): string {
  const base = slugify(title) || "plan"
  let candidate = base
  let suffix = 2
  while (listPlans(rootDir).includes(candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}
