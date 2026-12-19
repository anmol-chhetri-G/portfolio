const MAX_BODY_BYTES = 16 * 1024
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DEFAULT_TO = 'anmolsinghchetri34@gmail.com'
const DEFAULT_FROM = 'Portfolio Contact <onboarding@resend.dev>'

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { ...JSON_HEADERS, ...extraHeaders },
  })
}

function sanitizeHeaderText(value) {
  return String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isAllowedOrigin(request, requestUrl) {
  const origin = request.headers.get('Origin')
  if (!origin) return true
  if (origin === requestUrl.origin) return true
  try {
    const parsed = new URL(origin)
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'
  } catch {
    return false
  }
}

async function readBoundedJson(request) {
  const contentLength = Number(request.headers.get('Content-Length') || 0)
  if (contentLength > MAX_BODY_BYTES) {
    return { error: 'Payload too large', status: 413 }
  }
  if (!request.body) {
    return { error: 'Request body is required', status: 400 }
  }

  const reader = request.body.getReader()
  const chunks = []
  let total = 0

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > MAX_BODY_BYTES) {
      await reader.cancel()
      return { error: 'Payload too large', status: 413 }
    }
    chunks.push(value)
  }

  const bytes = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }

  try {
    const data = JSON.parse(new TextDecoder().decode(bytes))
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return { error: 'Invalid JSON payload', status: 400 }
    }
    return { data }
  } catch {
    return { error: 'Invalid JSON payload', status: 400 }
  }
}

function validateContactPayload(data) {
  const honeypot = typeof data.website === 'string' ? data.website.trim() : ''
  if (honeypot.length > 0) {
    return { spam: true }
  }

  const name = sanitizeHeaderText(data.name)
  const email = sanitizeHeaderText(data.email)
  const message = typeof data.message === 'string' ? data.message.trim() : ''

  if (name.length < 2 || name.length > 80) {
    return { error: 'Please enter your name (2–80 characters).' }
  }
  if (!email || email.length > 160 || !EMAIL_RE.test(email)) {
    return { error: 'Please enter a valid email address.' }
  }
  if (message.length < 10 || message.length > 3000) {
    return { error: 'Please enter a message (10–3000 characters).' }
  }

  return { name, email, message }
}

async function handleContactPost(request, env, requestUrl) {
  if (!isAllowedOrigin(request, requestUrl)) {
    return jsonResponse({ ok: false, error: 'Cross-origin requests are not allowed.' }, 403)
  }

  const parsed = await readBoundedJson(request)
  if (parsed.error) {
    return jsonResponse({ ok: false, error: parsed.error }, parsed.status)
  }

  const validation = validateContactPayload(parsed.data)
  if (validation.spam) {
    console.log(JSON.stringify({ message: 'contact honeypot triggered' }))
    return jsonResponse({ ok: true })
  }
  if (validation.error) {
    return jsonResponse({ ok: false, error: validation.error }, 400)
  }

  const apiKey = typeof env.RESEND_API_KEY === 'string' ? env.RESEND_API_KEY.trim() : ''
  if (!apiKey) {
    console.warn(JSON.stringify({ message: 'contact delivery skipped: RESEND_API_KEY missing' }))
    return jsonResponse(
      {
        ok: false,
        code: 'MAILER_UNCONFIGURED',
        error: 'Direct form delivery is not configured yet. Use Copy email or Gmail on the left.',
      },
      503,
    )
  }

  const toAddress = env.CONTACT_TO || DEFAULT_TO
  const fromAddress = env.CONTACT_FROM || DEFAULT_FROM
  const { name, email, message } = validation

  const textBody = [
    `New portfolio contact message from ${name}`,
    `Reply-To: ${email}`,
    '',
    message,
  ].join('\n')

  const htmlBody = [
    '<div style="font-family:system-ui,-apple-system,sans-serif;line-height:1.6;color:#0f2334">',
    `<h2 style="margin:0 0 12px">Portfolio message from ${escapeHtml(name)}</h2>`,
    `<p style="margin:0 0 16px;color:#4a6073"><strong>Reply-To:</strong> ${escapeHtml(email)}</p>`,
    `<pre style="white-space:pre-wrap;font-family:inherit;background:#f4eee0;padding:16px;border-radius:8px">${escapeHtml(message)}</pre>`,
    '</div>',
  ].join('')

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromAddress,
      to: [toAddress],
      reply_to: email,
      subject: `[Portfolio] ${name}`,
      text: textBody,
      html: htmlBody,
    }),
    signal: AbortSignal.timeout(8000),
  })

  if (!resendRes.ok) {
    console.error(
      JSON.stringify({
        message: 'resend delivery failed',
        status: resendRes.status,
      }),
    )
    return jsonResponse(
      {
        ok: false,
        error: 'Could not deliver message right now. Please try Copy email or Gmail on the left.',
      },
      502,
    )
  }

  console.log(JSON.stringify({ message: 'contact email delivered', status: resendRes.status }))
  return jsonResponse({ ok: true })
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    try {
      if (url.pathname === '/api/contact') {
        if (request.method !== 'POST') {
          return jsonResponse(
            { ok: false, error: 'Method not allowed' },
            405,
            { Allow: 'POST' },
          )
        }
        return await handleContactPost(request, env, url)
      }

      if (url.pathname.startsWith('/api/')) {
        return jsonResponse({ ok: false, error: 'Not found' }, 404)
      }

      return jsonResponse({ ok: false, error: 'Not found' }, 404)
    } catch (error) {
      console.error(
        JSON.stringify({
          message: 'worker unhandled error',
          path: url.pathname,
          error: error instanceof Error ? error.message : String(error),
        }),
      )
      return jsonResponse({ ok: false, error: 'Internal server error' }, 500)
    }
  },
}
