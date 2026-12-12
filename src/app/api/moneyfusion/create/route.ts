import { getRequestUser, adminClient } from '@/lib/api-auth'
import { SITE_URL } from '@/lib/moneyfusion'
import { jsonCors, optionsCors } from '@/lib/cors'

// Création d'un paiement MoneyFusion. Le montant est calculé ici, jamais pris tel quel du navigateur.
export async function POST(req: Request) {
  try {
    const ctx = await getRequestUser(req)
    if (!ctx) return jsonCors({ error: 'Non connecté' }, { status: 401 })

    const body = await req.json().catch(() => ({}))
    const kind = body?.kind
    const supabase = adminClient()
    let total = 0

    if (kind === 'activation') {
      const { data } = await supabase.from('app_settings').select('value').eq('key', 'activation_price').maybeSingle()
      total = Math.round(Number(data?.value) || 0)
    } else if (kind === 'recharge') {
      total = Math.round(Number(body?.amount))
      if (!(total >= 100 && total <= 500000)) return jsonCors({ error: 'Montant entre 100 et 500 000 FCFA.' }, { status: 400 })
    } else {
      return jsonCors({ error: 'Type de paiement inconnu.' }, { status: 400 })
    }
    if (total < 100) return jsonCors({ error: 'Montant invalide.' }, { status: 500 })

    // Interrupteur admin : si MoneyFusion est désactivé, le serveur refuse (même si l'écran est ouvert)
    const { data: prov } = await supabase.from('economy_settings').select('value').eq('key', 'pay_moneyfusion').maybeSingle()
    if (prov?.value?.enabled === false) return jsonCors({ error: 'Ce moyen de paiement est indisponible pour le moment.' }, { status: 503 })

    const apiUrl = process.env.MONEYFUSION_API_URL
    if (!apiUrl) return jsonCors({ error: 'MoneyFusion n\'est pas encore configuré sur le serveur (variable MONEYFUSION_API_URL absente).' }, { status: 503 })

    const { data: profile } = await supabase.from('profiles').select('full_name, phone').eq('id', ctx.user.id).single()
    // Infos saisies par le membre dans le formulaire (prioritaires), sinon celles du profil
    const saisieTel = String(body?.numeroSend ?? '').replace(/\D/g, '')
    const saisieNom = String(body?.nomclient ?? '').trim()
    const phoneDigits = saisieTel || String(profile?.phone || '').replace(/\D/g, '')
    const nomClient = saisieNom.length >= 3 ? saisieNom : ((profile?.full_name || '').trim() || 'Membre XAFEARN')
    if (phoneDigits.length < 8) {
      return jsonCors({ error: 'Ajoute ton numéro de téléphone dans ton profil avant de payer.' }, { status: 400 })
    }
    const ref = `XAF-${kind === 'activation' ? 'ACT' : 'REC'}-${Date.now()}`

    const r = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        totalPrice: total,
        article: [{ [kind === 'activation' ? 'Activation Premium' : 'Recharge XAFEARN']: total }],
        personal_Info: [{ userId: ctx.user.id, orderId: ref }],
        numeroSend: phoneDigits,
        nomclient: nomClient,
        return_url: `${SITE_URL}/dashboard`,
        webhook_url: `${SITE_URL}/api/moneyfusion/webhook`,
      }),
    })
    const raw = await r.text()
    let j: any = null
    try { j = JSON.parse(raw) } catch { j = null }
    // Journal sans valeurs sensibles : seulement les noms des champs reçus
    console.log('MoneyFusion create: http', r.status, 'champs', j ? Object.keys(j).join(',') : 'non-JSON')

    // Lecture tolérante : la forme exacte de la réponse peut varier
    const url: string | undefined = j?.url ?? j?.data?.url ?? j?.payment_url ?? j?.lien ?? undefined
    let token: string | undefined = j?.token ?? j?.data?.token ?? j?.tokenPay ?? undefined
    if (!token && url) {
      const m = url.match(/\/([A-Za-z0-9_-]{8,})\/(pay|payment)?\/?$/) || url.match(/\/payment\/([A-Za-z0-9_-]{8,})/)
      if (m) token = m[1]
    }
    const ok = r.ok && !!url && !!token && (j?.statut !== false)
    if (!ok) {
      // Diagnostic sans aucun secret : code HTTP, type de réponse, noms des champs
      const type = r.headers.get('content-type') || 'inconnu'
      const champs = j ? Object.keys(j).join(', ') : 'aucun (réponse non JSON)'
      const detail = `MoneyFusion (HTTP ${r.status}, ${type}) : ${champs}`
      return jsonCors({ error: j?.message ? 'MoneyFusion a refusé les données : ' + String(j.message) : detail }, { status: 502 })
    }

    await supabase.from('mf_payments').insert({ user_id: ctx.user.id, token, amount: total, kind })
    return jsonCors({ success: true, url })
  } catch (error) {
    console.error('MoneyFusion create:', error)
    return jsonCors({ error: 'Erreur serveur' }, { status: 500 })
  }
}

// Pré-vérification CORS envoyée par le navigateur (ou l'app) avant la requête réelle
export async function OPTIONS() {
  return optionsCors()
}
