#!/usr/bin/env node
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { validatePacket } from "./packet-schema.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/**
 * Packet directory resolution order:
 *   1. `--dir <path>` command flag
 *   2. `PROMPT_PACKET_DIR` environment variable
 *   3. default `JUST-PROMT-DONT-READ/`
 */
const dirFlagIndex = process.argv.indexOf("--dir")
const flagDir = dirFlagIndex >= 0 ? process.argv[dirFlagIndex + 1] : undefined
const packetDir = path.resolve(
  root,
  flagDir ?? process.env.PROMPT_PACKET_DIR ?? "JUST-PROMT-DONT-READ",
)

const failures = []
const packetFiles = fs.existsSync(packetDir)
  ? fs.readdirSync(packetDir).filter((name) => name.endsWith(".json"))
  : []

for (const file of packetFiles) {
  const filePath = path.join(packetDir, file)
  let packet
  try {
    packet = JSON.parse(fs.readFileSync(filePath, "utf8"))
  } catch (error) {
    failures.push(`${file}: invalid JSON (${error.message})`)
    continue
  }
  for (const failure of validatePacket(packet)) {
    failures.push(`${file}: ${failure}`)
  }
}

const result = {
  schema_version: 1,
  packet_directory: path.relative(root, packetDir).replaceAll(path.sep, "/"),
  failures,
}
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`)
if (failures.length) process.exitCode = 2
