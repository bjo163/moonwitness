/**
 * Minimal argument parsing for the dev lifecycle commands.
 *
 * Supported shapes:
 *   `--flag`            -> boolean true
 *   `--flag value`      -> string value
 *   `--flag=value`      -> string value
 *   positional tokens   -> collected in order
 */

export function parseArgs(argv = []) {
  const positional = []
  const flags = {}

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index]

    if (!token.startsWith("--")) {
      positional.push(token)
      continue
    }

    const equalsIndex = token.indexOf("=")
    if (equalsIndex !== -1) {
      flags[token.slice(2, equalsIndex)] = token.slice(equalsIndex + 1)
      continue
    }

    const name = token.slice(2)
    const next = argv[index + 1]
    if (next === undefined || next.startsWith("--")) {
      flags[name] = true
      continue
    }

    flags[name] = next
    index += 1
  }

  return { positional, flags }
}

/**
 * Read a flag as a trimmed string, or fall back to a default when the flag is
 * absent. A bare boolean flag (`--force`) resolves to the fallback because it
 * carries no value.
 */
export function readFlag(flags, name, fallback = undefined) {
  const value = flags[name]
  if (typeof value !== "string") return fallback
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : fallback
}

export function readBooleanFlag(flags, name) {
  return flags[name] === true || flags[name] === "true"
}
