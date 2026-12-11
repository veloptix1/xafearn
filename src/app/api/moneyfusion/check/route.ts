import { jsonCors, optionsCors } from '@/lib/cors'
import { getRequestUser, adminClient } from '@/lib/api-auth'
import { verifyWithMoneyFusion } from '@/lib/moneyfusion'

// Au retour du membre : vérifie ses paiements en attente, au cas où le webhook arrive en retard.
export async function POST(req: Request) {
  try {
    const ctx = await getRequestUser(req)
    if (!ctx) return jsonCors({ error: 'Non connecté' }, { status: 401 })
    const supabase = adminClient()
    const { data: pending } = await supabase.from('mf_payments').select('token, amount').eq('user_id', ctx.user.id).eq('status', 'pending').limit(5)
    let credited = 0
    for (const p of pending ?? []) {
      const v = await verifyWithMoneyFusion(p.token)
      if (!v?.paid) continue
      const { data } = await supabase.rpc('mf_mark_paid', { p_token: p.token, p_amount: v.amount })
      if (data?.success) credited++
    }
    return jsonCors({ success: true, credited })
  } catch (error) {
    console.error('MoneyFusion check:', error)
    return jsonCors({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// Pré-vérification CORS envoyée par le navigateur (ou l'app) avant la requête réelle
export async function OPTIONS() {
  return optionsCors()
}
