'use client'

import { useEffect, useState } from 'react'

/** Après l'inscription sur le site, aucun pop-up : le membre doit d'abord télécharger l'application. */
export default function WebPopupGate({ children }: { children: React.ReactNode }) {
  const [hide, setHide] = useState(false)
  useEffect(() => {
    setHide(sessionStorage.getItem('xa_post_signup') === '1')
  }, [])
  if (hide) return null
  return <>{children}</>
}
