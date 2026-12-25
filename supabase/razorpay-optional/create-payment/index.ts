// Creates a pending order in the database, then a matching Razorpay order. The secret key never leaves this function.
import { createClient } from 'npm:@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const url = Deno.env.get('SUPABASE_URL')!
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } },
    })
    const { data: u } = await userClient.auth.getUser()
    if (!u.user) return json({ error: 'login_required' }, 401)

    const { items, mode, detail } = await req.json()
    // Runs as the signed-in user, so the database rules (verified student, own listings, dates) all apply
    const { data: order, error } = await userClient.rpc('create_pending_order', {
      p_items: items, p_mode: mode, p_detail: detail ?? '',
    })
    if (error) return json({ error: error.message }, 400)

    const keyId = Deno.env.get('RAZORPAY_KEY_ID')!
    const secret = Deno.env.get('RAZORPAY_KEY_SECRET')!
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + btoa(`${keyId}:${secret}`) },
      body: JSON.stringify({ amount: Math.round(order.total * 100), currency: 'INR', receipt: order.id }),
    })
    const rz = await res.json()
    if (!res.ok) {
      await userClient.rpc('cancel_pending_order', { p_order: order.id })
      return json({ error: 'payment_provider_error' }, 502)
    }

    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
    await admin.from('orders').update({ razorpay_order_id: rz.id }).eq('id', order.id)

    return json({
      order_id: order.id, razorpay_order_id: rz.id, amount: rz.amount,
      key_id: keyId, total: order.total, shipping: order.shipping,
    })
  } catch (_e) {
    return json({ error: 'server_error' }, 500)
  }
})
