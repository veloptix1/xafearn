import { NextResponse } from 'next/server'
import { adminClient } from '@/lib/api-auth'
import { verifyWithMoneyFusion } from '@/lib/moneyfusion'

// Webhook : MoneyFusion nous prévient. On re-vérifie auprès de MoneyFusion avant de créditer.
export async function POST(req: Request) {
  try {
    const body: any = await req.json().catch(() => null)
    const token = body?.tokenPay ?? body?.token ?? body?.data?.token
    if (!token || typeof token !== 'string') return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })

    const verified = await verifyWithMoneyFusion(token)
    if (!verified?.paid) return NextResponse.json({ received: true, status: 'pending' })

    const supabase = adminClient()
    const { data, error } = await supabase.rpc('mf_mark_paid', { p_token: token, p_amount: verified.amount })
    if (error || !data?.success) return NextResponse.json({ received: true, status: 'refused' })
    return NextResponse.json({ received: true, status: 'paid' })
  } catch (error) {
    console.error('MoneyFusion webhook:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
