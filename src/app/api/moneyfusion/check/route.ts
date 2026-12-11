import { NextResponse } from 'next/server'
import { getRequestUser, adminClient } from '@/lib/api-auth'
import { verifyWithMoneyFusion } from '@/lib/moneyfusion'

// Au retour du membre : vérifie ses paiements en attente, au cas où le webhook arrive en retard.
export async function POST(req: Request) {
  try {
    const ctx = await getRequestUser(req)
    if (!ctx) return NextResponse.json({ error: 'Non connecté' }, { status: 401 })
    const supabase = adminClient()
    const { data: pending } = await supabase.from('mf_payments').select('token, amount').eq('user_id', ctx.user.id).eq('status', 'pending').limit(5)
    let credited = 0
    for (const p of pending ?? []) {
      const v = await verifyWithMoneyFusion(p.token)
      if (!v?.paid) continue
      const { data } = await supabase.rpc('mf_mark_paid', { p_token: p.token, p_amount: v.amount })
      if (data?.success) credited++
    }
    return NextResponse.json({ success: true, credited })
  } catch (error) {
    console.error('MoneyFusion check:', error)
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 })
  }
}
