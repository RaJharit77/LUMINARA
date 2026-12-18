/**
 * En-tête fixe du studio : logo LUMINARA, lien vers le dashboard
 * et bouton de déconnexion (NextAuth).
 */
"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function DashboardHeader() {
    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/85">
            <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:px-6 lg:px-8">
                <Link
                    href="/dashboard"
                    className="flex min-w-0 items-center gap-2 sm:gap-3"
                >
                    <Logo className="h-8 w-8 shrink-0 rounded-xl shadow-lg shadow-indigo-500/25 sm:h-9 sm:w-9" />
                    <div className="min-w-0">
                        <p className="truncate text-xs font-bold tracking-tight text-slate-900 sm:text-sm dark:text-white">
                            LUMINARA
                        </p>
                        <p className="hidden truncate text-[10px] font-medium tracking-wider text-slate-400 sm:block">
                            LEGENDARY CV STUDIO
                        </p>
                    </div>
                </Link>

                <button
                    onClick={() => signOut({ callbackUrl: "/login" })}
                    className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:px-3 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    aria-label="Déconnexion"
                >
                    <LogOut className="h-4 w-4" />
                    <span className="hidden sm:inline">Déconnexion</span>
                </button>
            </div>
        </header>
    );
}