import type { IncomingMessage, ServerResponse } from 'node:http'
import { randomUUID } from 'node:crypto'
import { verifyTotp } from '@moon/base'
import { getModel, createCtx, ANONYMOUS_ID, authSecurityContext } from '@moon/orm'
import { logger } from '../logger.js'
import { parseBody, sendJson } from '../utils/http.js'
import {
  generateSecureOtp,
  hashOtpToken,
  OTP_EXPIRY_MS,
  MAX_OTP_ATTEMPTS,
  issueJwt,
  resolveUserRole,
  authenticateRequest,
  AuthError,
} from '../utils/auth.js'
import type { AuthConfig } from './auth.js'

/**
 * The second factor.
 *
 * A login only issues a token once the second factor is confirmed. The
 * challenge lives in `vx.auth.challenge` under the `mfa` purpose, so it is
 * single-use, rate-limited, and expires on the same clock as a recovery code.
 *
 * The authenticator secret is never stored in the challenge. The challenge
 * only proves which login attempt is waiting; the code itself is checked
 * against the user's own secret with the canonical TOTP verifier, or against
 * the stored hash when the code was delivered by email.
 */

/** How the code for a pending challenge was delivered. */
export type MfaChannel = 'authenticator' | 'email'

/** The second-factor challenge pending for a user. */
interface PendingMfa {
  id: number
  userId: number
  tokenHash: string
  expiresAt: string
  attempts: number
  maxAttempts: number
}

export function isMfaRequired(user: Record<string, any>): boolean {
  return Boolean(user.two_factor_enabled ?? user.twoFactorEnabled)
}

/**
 * The channel an account uses.
 *
 * An account with an authenticator secret verifies against that secret.
 * An account without one receives the code by email.
 */
export function mfaChannelFor(user: Record<string, any>): MfaChannel {
  const secret = user.two_factor_secret || user.twoFactorSecret
  return secret ? 'authenticator' : 'email'
}

/**
 * Create the challenge that holds a login attempt open.
 *
 * For an emailed code the challenge stores the hash of the code, so the
 * plaintext never touches the database. For an authenticator challenge the
 * stored hash is a value no submitted code can match, and the code is
 * verified against the user's secret instead.
 */
export async function createMfaChallenge(
  env: any,
  userId: number,
  channel: MfaChannel,
  emailedCode: string | null
): Promise<{ challengeId: string; expiresAt: string }> {
  const VxAuthChallenge = getModel('vx.auth.challenge')
  if (!VxAuthChallenge) {
    throw new Error('Auth models not found')
  }

  const tokenHash = hashOtpToken(userId, emailedCode ?? randomUUID())
  const expiresAt = new Date(Date.now() + OTP_EXPIRY_MS).toISOString()

  const challenge = await VxAuthChallenge.spawn(VxAuthChallenge as any, env, {
    userId,
    purpose: 'mfa',
    tokenHash,
    expiresAt,
    attempts: 0,
    maxAttempts: MAX_OTP_ATTEMPTS,
  })

  return { challengeId: String(challenge.id), expiresAt }
}

/**
 * Read the live second-factor challenge for a user.
 */
async function readPendingMfa(env: any, userId: number): Promise<PendingMfa | null> {
  const VxAuthChallenge = getModel('vx.auth.challenge')
  if (!VxAuthChallenge) return null

  const challenges = await VxAuthChallenge.fetch(
    VxAuthChallenge as any,
    env,
    [
      ['userId', '=', userId],
      ['purpose', '=', 'mfa'],
    ],
    undefined,
    { order: 'createdAt desc', limit: 1 }
  )

  if (challenges.length === 0) return null
  const challenge = challenges[0]
  if (challenge.consumed_at || challenge.consumedAt) return null

  return {
    id: challenge.id,
    userId,
    tokenHash: challenge.token_hash || challenge.tokenHash,
    expiresAt: challenge.expires_at || challenge.expiresAt,
    attempts: Number(challenge.attempts || 0),
    maxAttempts: Number(challenge.max_attempts || challenge.maxAttempts || MAX_OTP_ATTEMPTS),
  }
}

/**
 * Confirm the second factor and issue the session.
 */
export async function handleVerifyMfa(
  req: IncomingMessage,
  res: ServerResponse,
  config: AuthConfig
): Promise<void> {
  try {
    const body = await parseBody(req)
    const { email, challengeId, otp } = body

    if (!email || !challengeId || !otp) {
      return sendJson(
        res,
        400,
        { error: 'Email, challenge reference, and verification code required' },
        req
      )
    }

    const VxUser = getModel('vx.user')
    const VxAuthChallenge = getModel('vx.auth.challenge')
    if (!VxUser || !VxAuthChallenge) {
      return sendJson(res, 500, { error: 'Auth models not found' }, req)
    }

    const env = createCtx(ANONYMOUS_ID, authSecurityContext('mfa'), getModel as any)
    const users = await VxUser.fetch(VxUser as any, env, [['email', '=', email]])
    if (users.length === 0) {
      return sendJson(res, 400, { error: 'Invalid request' }, req)
    }

    const user = users[0]
    const pending = await readPendingMfa(env, user.id)
    if (!pending) {
      return sendJson(res, 400, { error: 'No active verification challenge found' }, req)
    }

    // The challenge reference must match the live challenge, so a code
    // verified for one attempt cannot be replayed against another.
    if (String(challengeId) !== String(pending.id)) {
      return sendJson(res, 400, { error: 'Verification challenge does not match' }, req)
    }

    if (pending.attempts >= pending.maxAttempts) {
      return sendJson(res, 400, { error: 'Maximum verification attempts exceeded' }, req)
    }

    if (Date.now() > new Date(pending.expiresAt).getTime()) {
      return sendJson(res, 400, { error: 'Verification code has expired' }, req)
    }

    const submitted = String(otp).trim()
    const secret = user.two_factor_secret || user.twoFactorSecret
    const accepted = secret
      ? verifyTotp(submitted, secret)
      : hashOtpToken(user.id, submitted) === pending.tokenHash

    if (!accepted) {
      await VxAuthChallenge.morph(VxAuthChallenge as any, env, pending.id, {
        attempts: pending.attempts + 1,
      })
      return sendJson(res, 400, { error: 'Invalid verification code' }, req)
    }

    // The challenge is consumed before the token is issued, so a replayed
    // code cannot open a second session.
    await VxAuthChallenge.morph(VxAuthChallenge as any, env, pending.id, {
      consumedAt: new Date().toISOString(),
    })

    const { role, clearanceLevel } = await resolveUserRole(user.id, env)
    const token = issueJwt(
      {
        sub: user.id,
        email: user.email || user.login,
        tokenVersion: user.token_version || user.tokenVersion || 1,
        role,
        clearanceLevel,
      },
      config.jwtSecret
    )

    const lastLogin = new Date().toISOString()
    await VxUser.morph(VxUser as any, env, user.id, { lastLogin })

    logger.info('moon.auth', `Second factor confirmed for ${user.email || user.login}`)

    return sendJson(
      res,
      200,
      {
        token,
        user: {
          id: user.id,
          email: user.email || user.login,
          name: user.name || user.login || 'Administrator',
          role,
          clearanceLevel,
          lastLogin,
        },
      },
      req
    )
  } catch (err: any) {
    logger.error('moon.auth', 'Second factor verification error:', err)
    return sendJson(res, 500, { error: 'Internal server error' }, req)
  }
}

/**
 * Send a second-factor code by email for accounts that have no authenticator
 * secret yet.
 */
export async function emailMfaCode(
  config: AuthConfig,
  email: string,
  name: string,
  code: string
): Promise<boolean> {
  if (!config.emailUser || !config.emailPass) return false

  const nodemailer = await import('nodemailer')
  const mailer = nodemailer.createTransport({
    service: config.emailService || 'gmail',
    auth: { user: config.emailUser, pass: config.emailPass },
  })

  const fromAddress =
    config.emailFrom || `"MoonWitness Security" <${config.emailUser}>`

  await mailer.sendMail({
    from: fromAddress,
    to: email,
    subject: 'Your MoonWitness Verification Code',
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0b5c6e;">MoonWitness OS - Two-Factor Authentication</h2>
        <p>Hello ${name},</p>
        <p>Use the following 6-digit code to confirm your sign-in:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 4px; color: #0f172a; margin: 20px 0; text-align: center;">
          ${code}
        </div>
        <p>This code expires in 15 minutes. If you did not sign in, change your password.</p>
      </div>
    `,
  })

  return true
}

/**
 * The recovery codes an account keeps for the case where the authenticator
 * device is unavailable.
 */
export function parseRecoveryCodes(user: Record<string, any>): string[] {
  const raw = user.recovery_codes || user.recoveryCodes
  if (!raw) return []
  try {
    const parsed = JSON.parse(String(raw))
    return Array.isArray(parsed) ? parsed.map(String) : []
  } catch {
    return []
  }
}

/**
 * A fresh code for a delivery that cannot use an authenticator.
 */
export function newMfaCode(): string {
  return generateSecureOtp()
}

/**
 * Complete the profile that the account verification needs.
 *
 * The preferences blob carries the country and the timezone the visitor
 * chose, so the rest of the platform can read them without a second lookup.
 */
export async function handleUpdateProfile(
  req: IncomingMessage,
  res: ServerResponse,
  config: AuthConfig
): Promise<void> {
  try {
    const auth = await authenticateRequest(req, config.jwtSecret, { allowAnonymous: false })
    const body = await parseBody(req)
    const { name, country, timezone } = body

    const VxUser = getModel('vx.user')
    if (!VxUser) {
      return sendJson(res, 500, { error: 'User model not found' }, req)
    }

    const env = createCtx(auth.uid, authSecurityContext('mfa'), getModel as any)
    const users = await VxUser.fetch(VxUser as any, env, [['id', '=', auth.uid]])
    if (users.length === 0) {
      return sendJson(res, 404, { error: 'User not found' }, req)
    }

    const user = users[0]
    let preferences: Record<string, unknown> = {}
    try {
      const parsed = JSON.parse(String(user.preferences || "{}"))
      if (parsed && typeof parsed === "object") preferences = parsed
    } catch {
      preferences = {}
    }

    if (country) preferences.country = country
    if (timezone) preferences.timezone = timezone
    if (name) preferences.displayName = name

    await VxUser.morph(VxUser as any, env, auth.uid, {
      name: name || user.name,
      preferences: JSON.stringify(preferences),
    })

    return sendJson(
      res,
      200,
      {
        success: true,
        user: {
          id: user.id,
          email: user.email || user.login,
          name: name || user.name,
          preferences,
        },
      },
      req
    )
  } catch (err: any) {
    if (err instanceof AuthError) {
      return sendJson(res, err.statusCode, { error: err.message, code: err.code }, req)
    }
    logger.error('moon.auth', 'Profile update error:', err)
    return sendJson(res, 500, { error: 'Internal server error' }, req)
  }
}
