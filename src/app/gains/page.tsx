import Link from 'next/link'

// Page publique : aucun compte requis. Montants alignés sur les réglages de l'app.
const fmt = (n: number) => n.toLocaleString('fr-FR').replace(/\u202f|\u00a0/g, ' ')

const NIVEAU1 = 800
const NIVEAU2 = 500
const NIVEAU3 = 200

const niveau1Rows = [1, 5, 20, 100, 300, 600, 2000, 8000, 15000]
const reseauRows = [
  { n2: 5, n3: 10 },
  { n2: 20, n3: 40 },
  { n2: 100, n3: 200 },
  { n2: 300, n3: 600 },
]
const paliers = [
  { nom: 'Bronze', seuil: 5, gain: 1250 },
  { nom: 'Argent', seuil: 20, gain: 5000 },
  { nom: 'Or', seuil: 100, gain: 25000 },
  { nom: 'Platine', seuil: 300, gain: 75000 },
  { nom: 'Diamant', seuil: 600, gain: 150000 },
  { nom: 'Émeraude', seuil: 2000, gain: 500000 },
  { nom: 'Rubis', seuil: 8000, gain: 2000000 },
  { nom: 'Légende', seuil: 15000, gain: 3750000 },
]

export default function GainsPage() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-3xl px-4 py-10 space-y-10">
        <header className="space-y-3 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-sky-600">XAFEARN</p>
          <h1 className="text-3xl font-black">Tes gains avec le parrainage</h1>
          <p className="text-slate-600">Invite des personnes, elles activent leur Premium, tu gagnes. Voici les montants exacts.</p>
        </header>

        {/* Tableau 1 */}
        <section className="space-y-3">
          <h2 className="text-lg font-black">1. Filleuls directs (niveau 1)</h2>
          <p className="text-sm text-slate-600">Chaque personne que tu invites et qui active son Premium te rapporte <b>{fmt(NIVEAU1)} F</b>.</p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white">
                <tr><th className="px-4 py-3 text-left">Filleuls directs Premium</th><th className="px-4 py-3 text-right">Gain total</th></tr>
              </thead>
              <tbody>
                {niveau1Rows.map((n, i) => (
                  <tr key={n} className={i % 2 ? 'bg-slate-50' : ''}>
                    <td className="px-4 py-3 font-black text-sky-700">{fmt(n)}</td>
                    <td className="px-4 py-3 text-right font-black text-indigo-700">{fmt(n * NIVEAU1)} F</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Tableau 2 */}
        <section className="space-y-3">
          <h2 className="text-lg font-black">2. Ton réseau (niveaux 2 et 3)</h2>
          <p className="text-sm text-slate-600">
            Quand tes filleuls invitent à leur tour, tu touches <b>{fmt(NIVEAU2)} F</b> par Premium au deuxième niveau, et <b>{fmt(NIVEAU3)} F</b> au troisième.
          </p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Niveau 2</th>
                  <th className="px-4 py-3 text-left">Niveau 3</th>
                  <th className="px-4 py-3 text-right">Gain total</th>
                </tr>
              </thead>
              <tbody>
                {reseauRows.map((r, i) => (
                  <tr key={r.n2} className={i % 2 ? 'bg-slate-50' : ''}>
                    <td className="px-4 py-3 font-black text-sky-700">{fmt(r.n2)} personnes<span className="block text-xs font-normal text-slate-500">{fmt(NIVEAU2)} F chacune</span></td>
                    <td className="px-4 py-3 font-black text-sky-700">{fmt(r.n3)} personnes<span className="block text-xs font-normal text-slate-500">{fmt(NIVEAU3)} F chacune</span></td>
                    <td className="px-4 py-3 text-right font-black text-indigo-700">{fmt(r.n2 * NIVEAU2 + r.n3 * NIVEAU3)} F</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Tableau 3 */}
        <section className="space-y-3">
          <h2 className="text-lg font-black">3. Paliers Gold (bonus)</h2>
          <p className="text-sm text-slate-600">Un palier se débloque avec tes filleuls directs Premium. Il est récupéré <b>une seule fois</b>.</p>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-sm">
              <thead className="bg-gradient-to-r from-sky-500 to-indigo-600 text-white">
                <tr><th className="px-4 py-3 text-left">Palier</th><th className="px-4 py-3 text-left">Filleuls directs</th><th className="px-4 py-3 text-right">Bonus</th></tr>
              </thead>
              <tbody>
                {paliers.map((p, i) => (
                  <tr key={p.nom} className={i % 2 ? 'bg-slate-50' : ''}>
                    <td className="px-4 py-3 font-black">{p.nom}</td>
                    <td className="px-4 py-3 text-sky-700 font-bold">{fmt(p.seuil)}</td>
                    <td className="px-4 py-3 text-right font-black text-indigo-700">{fmt(p.gain)} F</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <p className="rounded-2xl border border-blue-200 bg-blue-50 p-4 text-xs leading-relaxed text-blue-900">
          Les gains dépendent de l&apos;activité réelle de ton réseau. Un parrain ne reçoit un gain que s&apos;il est lui-même Premium. Les gains sont versés après validation de l&apos;équipe. Aucun gain n&apos;est garanti.
        </p>

        <div className="text-center">
          <Link href="/telecharger" className="inline-block w-full max-w-sm rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-6 py-4 font-black text-white shadow-lg shadow-sky-500/30">
            Télécharger l&apos;application
          </Link>
        </div>
      </div>
    </main>
  )
}
