'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

/** Paiement MoneyFusion sur le site : un bouton, puis un formulaire (nom et téléphone). Affiché si l'admin l'a activé. */
export default function MoneyFusionCheckout({ kind, amount, label }: { kind: 'recharge' | 'activation'; amount?: number; label: string }) {
  const [supabase] = useState(() => createClient())
  const [enabled, setEnabled] = useState(false)
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  useEffect(() => {
    supabase.rpc('get_payment_providers').then(({ data }: any) => setEnabled(data ? !!data.moneyfusion : true))
    supabase.auth.getUser().then(async ({ data }: any) => {
      if (!data?.user) return
      const { data: p } = await supabase.from('profiles').select('full_name, phone').eq('id', data.user.id).single()
      if (p) { setName(p.full_name || ''); setPhone(p.phone || '') }
    })
  }, [supabase])

  if (!enabled) return null

  const send = async () => {
    const nomclient = name.trim()
    const numeroSend = phone.replace(/\D/g, '')
    if (nomclient.length < 3) return setMsg('Indique ton nom complet.')
    if (numeroSend.length < 8) return setMsg('Indique un numéro de téléphone valide.')
    setBusy(true)
    setMsg(null)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) { window.location.href = '/login'; return }
      const body: any = kind === 'recharge' ? { kind, amount: Math.round(Number(amount)), nomclient, numeroSend } : { kind, nomclient, numeroSend }
      const res = await fetch('/api/moneyfusion/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify(body),
      })
      const j = await res.json().catch(() => ({}))
      if (!res.ok || !j.url) { setMsg(j.error || 'Paiement impossible pour le moment.'); return }
      window.location.href = j.url
    } catch {
      setMsg('Connexion impossible. Réessaie.')
    } finally {
      setBusy(false)
    }
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-black shadow-lg shadow-sky-500/30">
        {label}
      </button>
    )
  }

  return (
    <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 space-y-3">
      <p className="text-sm font-black text-slate-900">Tes informations pour le paiement</p>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom complet" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm" />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" placeholder="Numéro de téléphone" className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm" />
      {msg && <p className="text-xs font-bold text-rose-600">{msg}</p>}
      <button type="button" disabled={busy} onClick={send} className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-black disabled:opacity-50">
        {busy ? 'Ouverture…' : 'Envoyer et payer'}
      </button>
    </div>
  )
}
