import { Resend } from 'resend'

// Resend n'est initialisé que si RESEND_API_KEY est défini.
// En dev sans clé, les emails sont loggés dans la console.

let resend: Resend | null = null

function getResend(): Resend {
  if (!resend) {
    const key = process.env['RESEND_API_KEY']
    if (!key) throw new Error('[email] RESEND_API_KEY manquant')
    resend = new Resend(key)
  }
  return resend
}

const FROM = process.env['EMAIL_FROM'] ?? 'StockPro V2 <noreply@stockpro.ma>'

// ---------------------------------------------------------------------------

interface SendResult {
  ok: boolean
  id?: string
  error?: string
}

async function send(opts: {
  to: string
  subject: string
  html: string
}): Promise<SendResult> {
  if (!process.env['RESEND_API_KEY']) {
    console.log(`[email:dev] To: ${opts.to} | Subject: ${opts.subject}`)
    return { ok: true, id: 'dev-noop' }
  }

  const { data, error } = await getResend().emails.send({
    from: FROM,
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
  })

  if (error) {
    console.error('[email] Erreur Resend :', error)
    return { ok: false, error: error.message }
  }

  return { ok: true, id: data?.id }
}

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------

export async function sendWelcomeEmail(to: string, name: string): Promise<SendResult> {
  return send({
    to,
    subject: 'Bienvenue sur StockPro V2 !',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h1 style="color:#4F46E5">Bienvenue, ${name} !</h1>
        <p>Votre compte StockPro V2 a été créé avec succès.</p>
        <p>Commencez dès maintenant à gérer votre stock efficacement.</p>
        <a href="${process.env['AUTH_URL'] ?? 'http://localhost:3000'}/dashboard"
           style="display:inline-block;background:#4F46E5;color:#fff;padding:10px 24px;border-radius:6px;text-decoration:none;margin-top:16px">
          Accéder au tableau de bord
        </a>
        <p style="color:#94a3b8;font-size:12px;margin-top:32px">
          StockPro V2 — Gestion de stock pour les PME marocaines
        </p>
      </div>
    `,
  })
}

export async function sendPasswordResetEmail(
  to: string,
  token: string,
): Promise<SendResult> {
  const resetUrl = `${process.env['AUTH_URL'] ?? 'http://localhost:3000'}/reset-password?token=${token}`
  return send({
    to,
    subject: 'Réinitialisation de votre mot de passe',
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto">
        <h1 style="color:#4F46E5">Réinitialisation du mot de passe</h1>
        <p>Vous avez demandé à réinitialiser votre mot de passe.</p>
        <p>Ce lien est valable <strong>1 heure</strong>.</p>
        <a href="${resetUrl}"
           style="display:inline-block;background:#4F46E5;color:#fff;padding:10px 24px;border-radius:6px;text-decoration:none;margin-top:16px">
          Réinitialiser mon mot de passe
        </a>
        <p style="color:#64748b;font-size:13px;margin-top:16px">
          Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.
        </p>
        <p style="color:#94a3b8;font-size:12px;margin-top:32px">
          StockPro V2
        </p>
      </div>
    `,
  })
}
