'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

/** Après l'inscription sur le site : rappelle de télécharger l'application, à chaque passage sur le tableau de bord. */
export default function DownloadAppBanner() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    setShow(localStorage.getItem('xa_need_app') === '1')
  }, [])

  if (!show) return null

  return (
    <section className="mx-4 mt-4 rounded-3xl bg-gradient-to-r from-sky-500 to-indigo-600 p-5 text-white shadow-lg">
      <p className="text-lg font-black">Télécharge l&apos;application</p>
      <p className="mt-1 text-sm text-sky-50">Ton compte est créé. Pour tout utiliser, installe l&apos;application XAFEARN : tout se passe dans l&apos;app.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Link href="/telecharger" className="rounded-2xl bg-white py-3 text-center text-sm font-black text-indigo-900">Télécharger</Link>
        <button
          type="button"
          onClick={() => { localStorage.removeItem('xa_need_app'); setShow(false) }}
          className="rounded-2xl bg-white/20 py-3 text-sm font-black text-white"
        >
          J&apos;ai l&apos;application
        </button>
      </div>
    </section>
  )
}
