/**
 * Mission UI auditor for the MoonWitness OS public surfaces.
 *
 * The public surface is an instrument console, so the guard protects the
 * properties a reader depends on rather than the styling of a document:
 * a title must stay legible, prose must stay within a readable measure, and
 * an interactive control must remain reachable.
 *
 * The blueprint's own visual language — uppercase instrument labels, large
 * display type, glow, and gradient surfaces — is permitted inside the mission
 * shell and outside the reading column.
 */

/** The routes that carry the platform's reading surfaces. */
const READING_SURFACES = ["knowledge", "auth"]

export function researchUiFindings(file, content) {
  const normalizedPath = file.replaceAll('\\', '/')

  // Scope: the public mission surfaces in apps/web.
  if (!/^apps\/web\/components\/(?:hero|home|knowledge|auth|layouts|observatory|profile|shell)\/.*\.tsx$/.test(normalizedPath)) {
    return []
  }
  if (normalizedPath.includes('cosmic-3d-background.tsx')) return []

  const findings = []
  const isReadingSurface = READING_SURFACES.some((surface) =>
    normalizedPath.includes(`/components/${surface}/`),
  )

  const rules = [
    // 1. Display type must not outgrow the panel it sits in. A section title
    //    may be large; an arbitrary pixel size is not a token.
    [/^(?:.*:)?text-\[(?:4[8-9]|[5-9]\d|\d{3,})px\]$/, 'Use a display type token instead of an arbitrary pixel size'],

    // 2. Letter spacing stays inside the instrument vocabulary. The wide
    //    tracking used by blueprint labels is allowed; an extreme value that
    //    breaks legibility is not.
    [
      /^(?:.*:)?tracking-\[(?:[1-9]|\.\d{3,})(?:em|px|rem)\]$/,
      'Keep tracking within a legible range for instrument labels',
    ],

    // 3. Reading surfaces keep their line height. The console may compress
    //    panels; prose may not.
    ...(isReadingSurface
      ? [
          [
            /^(?:.*:)?leading-(?:none|tight|snug)$/,
            'Keep reading line height relaxed so the text stays readable',
          ],
        ]
      : []),

    // 4. Reading surfaces keep a readable measure. The console may run wide.
    ...(isReadingSurface
      ? [
          [
            /^(?:.*:)?max-w-\[(?:1[6-9]\d{2}|[2-9]\d{3})px\]$/,
            'Keep reading paragraphs within a readable measure',
          ],
        ]
      : []),

    // 5. A decorative bounce on a structural element reads as a defect.
    [/^(?:.*:)?animate-(?:bounce|ping)$/, 'Avoid decorative bouncing on structural elements'],

    // 6. An interactive control must keep a reachable target.
    [/^(?:.*:)?h-\[[1-3]?[0-9]?px\]$/, 'Keep interactive controls at a reachable height'],
  ]

  for (const match of content.matchAll(/className\s*=\s*"([^"]*)"/g)) {
    const line = content.slice(0, match.index).split('\n').length
    for (const token of match[1].split(/\s+/)) {
      const rule = rules.find(([pattern]) => pattern.test(token))
      if (rule) findings.push({ file, line, token, fix: rule[1] })
    }
  }

  return findings
}
