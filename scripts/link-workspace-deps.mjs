/**
 * Link the workspace dependencies for a package that has not been installed yet.
 *
 * Bun creates the node_modules layout during `bun install`, but a freshly
 * added workspace package is not picked up by an incremental install. This
 * script reproduces the junctions bun would create, so a new package can be
 * built and tested without a full reinstall.
 *
 * Usage: node scripts/link-workspace-deps.mjs <package-dir>
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const BUN_STORE = path.join(REPO_ROOT, "node_modules", ".bun")

function findInBunStore(packageName) {
  const scope = packageName.startsWith('@')
    ? packageName.split('/')
    : null
  // Bun encodes a scoped name as "@scope+pkg@version".
  const prefix = scope ? `${scope[0]}+${scope[1]}@` : `${packageName}@`
  if (!fs.existsSync(BUN_STORE)) return null
  let best = null
  let bestVersion = ''
  for (const entry of fs.readdirSync(BUN_STORE)) {
    if (!entry.startsWith(prefix)) continue
    const candidate = path.join(BUN_STORE, entry, 'node_modules', packageName)
    if (!fs.existsSync(candidate)) continue
    const version = entry.slice(prefix.length).split('_')[0]
    if (!best || compareVersions(version, bestVersion) > 0) {
      best = candidate
      bestVersion = version
    }
  }
  return best
}

function compareVersions(a, b) {
  const left = a.split('.').map((part) => Number.parseInt(part, 10) || 0)
  const right = b.split('.').map((part) => Number.parseInt(part, 10) || 0)
  for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
    const diff = (left[i] ?? 0) - (right[i] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

function link(target, linkPath) {
  if (!target || fs.existsSync(linkPath)) return false
  fs.mkdirSync(path.dirname(linkPath), { recursive: true })
  try {
    fs.symlinkSync(target, linkPath, "junction")
    return true
  } catch {
    return false
  }
}

function findWorkspacePackage(name) {
  const roots = [path.join(REPO_ROOT, 'packages'), path.join(REPO_ROOT, 'apps')]
  for (const root of roots) {
    if (!fs.existsSync(root)) continue
    for (const entry of fs.readdirSync(root)) {
      const candidate = path.join(root, entry)
      const manifest = path.join(candidate, 'package.json')
      if (!fs.existsSync(manifest)) continue
      try {
        if (JSON.parse(fs.readFileSync(manifest, 'utf8')).name === name) return candidate
      } catch {
        /* ignore */
      }
    }
  }
  return null
}

function linkWorkspace(packageDir) {
  const manifest = JSON.parse(fs.readFileSync(path.join(packageDir, "package.json"), "utf8"))
  const deps = {
    ...(manifest.dependencies ?? {}),
    ...(manifest.devDependencies ?? {}),
  }
  const created = []

  for (const [name, range] of Object.entries(deps)) {
    if (String(range).startsWith('workspace:')) {
      const candidate = findWorkspacePackage(name)
      if (candidate && link(candidate, path.join(packageDir, 'node_modules', name))) created.push(name)
      continue
    }
    const store = findInBunStore(name)
    if (store && link(store, path.join(packageDir, 'node_modules', name))) created.push(name)
  }

  // Scoped packages such as @types/node resolve through their scope folder.
  for (const [name] of Object.entries(deps)) {
    if (!name.startsWith('@types/')) continue
    const scopeDir = path.join(packageDir, 'node_modules', '@types')
    const target = path.join(scopeDir, name.split('/')[1])
    if (fs.existsSync(target)) continue
    const store = findInBunStore(name)
    if (store) {
      fs.mkdirSync(scopeDir, { recursive: true })
      if (link(store, target)) created.push(name)
    }
  }

  return created
}

const target = process.argv[2]
if (!target) {
  process.stderr.write("usage: node scripts/link-workspace-deps.mjs <package-dir>\n")
  process.exit(1)
}

const packageDir = path.resolve(process.cwd(), target)
const created = linkWorkspace(packageDir)
process.stdout.write(`linked ${created.length} dependency(ies): ${created.join(", ") || "(none)"}\n`)
