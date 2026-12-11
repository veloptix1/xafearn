import { NextResponse } from 'next/server'

// L'app (Capacitor) appelle le site depuis une autre origine : il faut ces en-têtes.
// Les routes restent protégées par le jeton de connexion (Authorization), jamais par l'origine seule.
export const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

export function jsonCors(body: any, init?: { status?: number }) {
  return NextResponse.json(body, { status: init?.status ?? 200, headers: CORS })
}

export function optionsCors() {
  return new NextResponse(null, { status: 204, headers: CORS })
}
