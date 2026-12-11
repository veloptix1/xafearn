import MoneyFusionPay from '@/components/MoneyFusionPay'

export default function PaiementPage() {
  return (
    <main className="mx-auto max-w-md space-y-8 p-6">
      <section className="space-y-3">
        <h1 className="text-xl font-black text-slate-900">Recharger mon solde</h1>
        <MoneyFusionPay kind="recharge" />
      </section>
      <section className="space-y-3">
        <h2 className="text-lg font-black text-slate-900">Activer mon Premium</h2>
        <MoneyFusionPay kind="activation" />
      </section>
    </main>
  )
}
