import { NextResponse } from 'next/server'
import { getRequestUser, adminClient } from '@/lib/api-auth'

// Vérification côté serveur (doc LeekPay : confirmer via GET /api/v1/checkout/{id} si le webhook n'a pas encore répondu).
// Ne crédite que les paiements EN ATTENTE enregistrés par nous, pour l'utilisateur connecté.
export async function POST(req: Request) {
  try {
    const ctx = await getRequestUser(req)
    if (!ctx) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
    if (!process.env.LEEKPAY_SECRET_KEY) return NextResponse.json({ error: 'Paiement indisponible pour le moment' }, { status: 503 })

    const supabase = adminClient()
    const { data: pending } = await supabase
      .from('leekpay_payments')
      .select('checkout_id, amount, status')
      .eq('user_id', ctx.user.id)
      .eq('status', 'pending')
      .limit(5)

    let credited = 0
    for (const p of pending ?? []) {
      const r = await fetch(`https://leekpay.fr/api/v1/checkout/${encodeURIComponent(p.checkout_id)}`, {
        headers: { Authorization: `Bearer ${process.env.LEEKPAY_SECRET_KEY}` },
      })
      if (!r.ok) continue
      const j = await r.json().catch(() => null)
      if (j?.data?.status !== 'paid') continue
      const { error } = await supabase.rpc('handle_leekpay_payment', {
        p_checkout_id: p.checkout_id,
        p_amount: p.amount,
        p_user_id: ctx.user.id,
      })
      if (error) continue
      await supabase.from('leekpay_payments').update({ status: 'completed' }).eq('checkout_id', p.checkout_id).eq('status', 'pending')
      credited++
    }
    return NextResponse.json({ success: true, credited })
  } catch (error) {
    console.error('LeekPay verify:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
