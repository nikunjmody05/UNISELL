// Confirms a payment by checking Razorpay's signature with the secret key, then marks the order paid.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}
const safeEqual = (a: string, b: string) =>
  a.length === b.length && [...a].reduce((x, c, i) => x | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: u } = await userClient.auth.getUser()
    if (!u.user) return json({ error: 'login_required' }, 401)

    const { order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json()
    if (![order_id, razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === 'string' && v.length < 200)) {
      return json({ error: 'bad_request' }, 400)
    }

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    const { data: order } = await admin.from('orders')
      .select('id,user_id,razorpay_order_id,payment_status').eq('id', order_id).maybeSingle()
    if (!order || order.user_id !== u.user.id || order.razorpay_order_id !== razorpay_order_id) {
      return json({ error: 'not_found' }, 404)
    }
    if (order.payment_status === 'paid') return json({ ok: true })

    const expected = await hmacHex(Deno.env.get('RAZORPAY_KEY_SECRET')!, `${razorpay_order_id}|${razorpay_payment_id}`)
    if (!safeEqual(expected, razorpay_signature)) return json({ error: 'bad_signature' }, 400)

    await admin.from('orders').update({
      payment_status: 'paid', status: 'Confirmed', method: 'razorpay',
      razorpay_payment_id, paid_at: new Date().toISOString(),
    }).eq('id', order_id)
    return json({ ok: true })
  } catch (_e) {
    return json({ error: 'server_error' }, 500)
  }
})
