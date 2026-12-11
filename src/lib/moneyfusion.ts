// Intégration MoneyFusion (FusionPay). Serveur uniquement : aucune clé ni appel depuis le navigateur.
// Variables d'environnement (Vercel) :
//   MONEYFUSION_API_URL     : lien API de création de paiement (tableau de bord MoneyFusion)
//   MONEYFUSION_VERIFY_URL  : lien de vérification de l'état d'un paiement (à confirmer dans la doc)
// Adresse canonique (www) : évite la redirection 308 qui casse les requêtes POST et le webhook
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.getagriculture.store'

/** Vérification auprès de MoneyFusion : on ne croit jamais un webhook seul. */
export async function verifyWithMoneyFusion(token: string): Promise<{ paid: boolean; amount: number } | null> {
  const base = process.env.MONEYFUSION_VERIFY_URL
  if (!base) return null
  const r = await fetch(`${base}${encodeURIComponent(token)}`, { method: 'GET' })
  if (!r.ok) return null
  const j: any = await r.json().catch(() => null)
  if (!j) return null
  const status = String(j?.data?.statut ?? j?.data?.status ?? j?.statut ?? j?.status ?? '').toLowerCase()
  const amount = Number(j?.data?.montant ?? j?.data?.amount ?? j?.montant ?? j?.amount ?? 0)
  return { paid: status === 'paid' || status === 'payé' || status === 'success', amount }
}
