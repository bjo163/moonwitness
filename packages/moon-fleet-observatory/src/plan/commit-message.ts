/**
 * Conventional commit message validation.
 *
 * The repository documents focused conventional commits in `DEVELOPMENT.md`.
 * The rule is implemented here rather than pulled from a package so the hook
 * keeps working without an install step and without a network fetch.
 */

/** Commit types the repository uses. */
export const ALLOWED_TYPES = [
  'feat',
  'fix',
  'docs',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
  'style',
]

/** Types that describe a change to behaviour rather than to the repository. */
export const BEHAVIOUR_TYPES = ['feat', 'fix', 'perf', 'revert']

const PATTERN = /^([a-z]+)(?:\(([^()]+)\))?(!)?: (.+)$/

/**
 * Validate a commit message subject line.
 *
 * Returns the list of problems; an empty list means the message is accepted.
 */
export function validateCommitSubject(subject: string): string[] {
  const failures: string[] = []
  const text = (subject ?? '').trim()

  if (!text) {
    failures.push('the commit message is empty')
    return failures
  }

  if (text.length > 100) {
    failures.push(`the subject line is ${text.length} characters; keep it under 100`)
  }

  const match = PATTERN.exec(text)
  if (!match) {
    failures.push(
      'the subject must read `type(scope): description`, for example `fix(orm): create real transaction context`',
    )
    return failures
  }

  const [, type = '', scope = '', breaking = '', description = ''] = match

  if (!ALLOWED_TYPES.includes(type)) {
    failures.push(`"${type}" is not an allowed commit type (allowed: ${ALLOWED_TYPES.join(', ')})`)
  }
  if (scope && !/^[a-z0-9][a-z0-9-]*$/.test(scope)) {
    failures.push(`"${scope}" is not a valid scope; use lowercase words separated by dashes`)
  }
  if (description.trim().length < 10) {
    failures.push('the description must be at least 10 characters and describe the change')
  }
  if (/[.]$/.test(description)) {
    failures.push('the description must not end with a period')
  }
  if (breaking === '!' && !BEHAVIOUR_TYPES.includes(type)) {
    failures.push(`a breaking marker is only meaningful for ${BEHAVIOUR_TYPES.join(', ')}`)
  }

  return failures
}

/**
 * Validate the whole message, including the body conventions.
 */
export function validateCommitMessage(message: string): string[] {
  const lines = (message ?? '').split(/\r?\n/)
  const failures = validateCommitSubject(lines[0] ?? '')

  const tail = lines.slice(1)
  const body = tail.join('\n').trim()
  if (body) {
    const separator = tail[0] ?? ''
    const rest = tail.slice(1).join('\n').trim()
    if (separator.trim() !== '') {
      failures.push('the subject must be followed by a blank line before the body')
    } else if (!rest) {
      failures.push('the body is empty')
    }
  }

  return failures
}

/**
 * Suggest a conventional subject when the message does not follow the format.
 */
export function suggestSubject(message: string): string {
  const firstLine = (message ?? '').split(/\r?\n/)[0]?.trim() ?? ''
  if (!firstLine) return 'chore: describe the change'
  if (PATTERN.test(firstLine)) return firstLine

  const cleaned = firstLine.replace(/[.:;!?]+$/, '').toLowerCase()
  const scoped = cleaned.includes(' ')
    ? cleaned.split(' ').slice(0, 4).join(' ')
    : cleaned
  return `chore: ${scoped}`
}
