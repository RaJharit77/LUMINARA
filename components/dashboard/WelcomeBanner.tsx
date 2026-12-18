/**
 * Bandeau d'accueil : message personnalisé avec le prénom de
 * l'utilisateur et rappel des versions disponibles (FR / EN).
 */
import { Sparkles, FileText, ShieldCheck, Zap } from "lucide-react";

export function WelcomeBanner({ userName }: { userName: string }) {
    return (
        <section className="relative isolate overflow-hidden rounded-2xl bg-linear-to-br from-slate-900 via-indigo-950 to-slate-900 px-4 py-6 shadow-2xl sm:rounded-3xl sm:px-6 sm:py-8 lg:px-9 lg:py-10">
            <div className="absolute -right-20 -top-32 -z-10 h-60 w-60 rounded-full bg-indigo-500/20 blur-3xl sm:h-80 sm:w-80" />
            <div className="absolute -bottom-40 left-1/3 -z-10 h-56 w-56 rounded-full bg-violet-500/20 blur-3xl sm:h-72 sm:w-72" />

            <div className="relative flex flex-col justify-between gap-5 sm:gap-6 lg:flex-row lg:items-center lg:gap-8">
                <div className="min-w-0 max-w-2xl space-y-3 sm:space-y-4">
                    <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/20 bg-indigo-400/10 px-2.5 py-1 text-[10px] font-medium text-indigo-300 sm:px-3 sm:py-1.5 sm:text-xs">
                        <Sparkles className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                        <span className="truncate">Luminara · Legendary CV Studio</span>
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                        Bonjour, {userName}.
                    </h1>

                    <p className="max-w-xl text-xs leading-6 text-slate-400 sm:text-sm sm:leading-7 lg:text-base">
                        Gérez votre identité professionnelle et générez des CV bilingues
                        prêts à l&apos;emploi.
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-slate-400 sm:gap-3 sm:pt-2 sm:text-xs">
                        <span className="flex items-center gap-1.5 sm:gap-2">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400 sm:h-4 sm:w-4" />
                            Espace sécurisé
                        </span>
                        <span className="h-1 w-1 rounded-full bg-slate-600" />
                        <span className="flex items-center gap-1.5 sm:gap-2">
                            <FileText className="h-3.5 w-3.5 text-indigo-400 sm:h-4 sm:w-4" />
                            Export PDF A4
                        </span>
                    </div>
                </div>

                <div className="hidden shrink-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm sm:flex sm:gap-4 sm:p-5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-400 sm:h-14 sm:w-14">
                        <Zap className="h-6 w-6 sm:h-7 sm:w-7" />
                    </div>
                    <div>
                        <p className="text-xl font-bold text-white sm:text-2xl">02</p>
                        <p className="text-[10px] text-slate-400 sm:text-xs">
                            Versions disponibles
                        </p>
                        <p className="mt-0.5 text-[10px] font-medium text-emerald-400 sm:mt-1 sm:text-xs">
                            Français · English
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}