'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/** Paiement MoneyFusion : recharge du solde ou activation Premium. Affiché seulement si l'admin l'a activé. */
export default function MoneyFusionPay({ kind }: { kind: 'recharge' | 'activation' }) {
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [amount, setAmount] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createClient()
    supabase.rpc('get_payment_providers').then(({ data }: any) => setEnabled(data ? !!data.moneyfusion : true))
  }, [])

  if (enabled === null || enabled === false) return null

  const pay = async () => {
    setError(null)
    setBusy(true)
    try {
      const supabase = createClient()
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { window.location.href = '/login'; return }
      const body = kind === 'recharge' ? { kind, amount: Number(amount) } : { kind }
      const res = await fetch('/api/moneyfusion/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(body),
      })
      const j = await res.json()
      if (!res.ok || !j.url) { setError(j.error || 'Paiement impossible pour le moment.'); return }
      window.location.href = j.url
    } catch {
      setError('Connexion impossible. Réessaie.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      {kind === 'recharge' && (
        <input inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))} placeholder="Montant en FCFA (500 minimum)" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm" />
      )}
      <button onClick={pay} disabled={busy || (kind === 'recharge' && Number(amount) < 500)} className="w-full rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 py-4 font-black text-white disabled:opacity-50">
        {busy ? 'Redirection…' : kind === 'recharge' ? 'Recharger avec MoneyFusion' : 'Activer avec MoneyFusion'}
      </button>
      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  )
}
