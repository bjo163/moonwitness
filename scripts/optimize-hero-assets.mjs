#!/usr/bin/env node
/**
 * Optimize the hero background assets.
 *
 * The blueprint backgrounds ship as large PNG files because they are design
 * references. The console loads them as a crossfading backdrop, so they need
 * a web-ready derivative rather than the reference master.
 *
 * The script writes WebP beside each source and reports the saving. It never
 * deletes the source, because the references stay part of the repository.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const sourceDir = path.join(root, "apps", "web", "public", "blueprint")
const outputDir = path.join(root, "apps", "web", "public", "hero")

/** The backgrounds the console loads. */
const SOURCES = [
  "BG-HERO-01.png",
  "BG-HERO-02.png",
  "BG-HERO-03.png",
  "BG-HERO-04.png",
  "BG-HERO-05.png",
  "BG-HERO-06.png",
  "BG-HERO-07.png",
  "BG-HERO-08.png",
]

const WIDTH = 1920
const QUALITY = 72

async function main() {
  const sharp = await import("sharp").catch(() => null)
  if (!sharp) {
    console.error("sharp is required: bun add -d sharp")
    process.exitCode = 1
    return
  }

  fs.mkdirSync(outputDir, { recursive: true })

  let before = 0
  let after = 0

  for (const name of SOURCES) {
    const source = path.join(sourceDir, name)
    if (!fs.existsSync(source)) {
      console.warn(`skip ${name}: not found`)
      continue
    }

    const target = path.join(outputDir, name.replace(/\.png$/, ".webp"))
    const input = fs.statSync(source).size
    before += input

    await sharp.default(source)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: QUALITY })
      .toFile(target)

    const output = fs.statSync(target).size
    after += output

    const saved = (1 - output / input) * 100
    console.log(
      `${name} -> ${path.basename(target)}  ${(input / 1024 / 1024).toFixed(2)}MB -> ${(output / 1024 / 1024).toFixed(2)}MB (${saved.toFixed(0)}% smaller)`,
    )
  }

  if (before > 0) {
    console.log(
      `\nTotal ${(before / 1024 / 1024).toFixed(1)}MB -> ${(after / 1024 / 1024).toFixed(1)}MB`,
    )
  }
}

await main()
