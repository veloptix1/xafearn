import type { Metadata } from "next";
import Link from "next/link";

const APK_URL = "https://github.com/veloptix1/xafearn-app/releases/latest/download/xafearn.apk";

export const metadata: Metadata = {
  title: "Télécharger XAFEARN - Application Android",
  description: "Télécharge l'application XAFEARN pour Android : formations, minage, Market et bien plus.",
};

export default function TelechargerPage() {
  return (
    <main className="min-h-dvh bg-gradient-to-br from-sky-50 via-white to-emerald-50 flex flex-col items-center px-5 py-10">
      <img src="/logo.png" alt="XAFEARN" className="h-10 w-auto mb-10" />

      <section className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-lg p-7 text-center space-y-5">
        <div className="mx-auto w-20 h-20 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-4xl shadow-md">
          📲
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black text-slate-900">Application XAFEARN</h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Apprends, gagne et fais grandir tes activités depuis ton téléphone Android.
          </p>
        </div>

        <a
          href={APK_URL}
          download
          className="block w-full py-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-base shadow-md active:scale-[0.98] transition"
        >
          Télécharger pour Android
        </a>

        <p className="text-[11px] text-slate-500">Fichier officiel · xafearn.apk · compatible Android 7 et plus</p>

        <div className="text-left text-xs text-slate-600 space-y-2 pt-4 border-t border-slate-100">
          <p className="font-bold text-slate-800 text-sm">Comment installer ?</p>
          <p>1. Appuie sur le bouton et attends la fin du téléchargement.</p>
          <p>2. Ouvre le fichier <b>xafearn.apk</b> depuis tes téléchargements.</p>
          <p>3. Si Android le demande, autorise l&apos;installation depuis ce navigateur.</p>
          <p>4. Connecte-toi avec ton compte : tes données sont conservées.</p>
        </div>

        <div className="text-left text-[11px] text-slate-500 bg-slate-50 rounded-xl p-3 leading-relaxed">
          🔒 Télécharge uniquement depuis cette page. Une mise à jour s&apos;installe par-dessus l&apos;ancienne version, sans la désinstaller.
        </div>
      </section>

      <nav className="mt-8 flex gap-4 text-xs text-slate-500">
        <Link href="/" className="underline">Accueil</Link>
        <Link href="/conditions" className="underline">Conditions</Link>
        <Link href="/confidentialite" className="underline">Confidentialité</Link>
      </nav>
    </main>
  );
}
