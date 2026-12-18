"use client";

/**
 * Carte « Lien de partage public » : génère, copie, régénère ou révoque
 * l'URL publique /share/[shareId] (une par langue) qui affiche le CV avec
 * un bouton de téléchargement PDF.
 */
import { useState, useTransition } from "react";
import {
    Check,
    Copy,
    ExternalLink,
    Globe,
    Link2,
    Loader2,
    RefreshCw,
    Trash2,
} from "lucide-react";
import {
    generateShareLink,
    revokeShareLink,
} from "@/app/dashboard/actions";

interface ShareLinkCardProps {
    shareId: string | null;
}

export function ShareLinkCard({ shareId }: ShareLinkCardProps) {
    const [currentShareId, setCurrentShareId] = useState(shareId);
    const [copiedLang, setCopiedLang] = useState<"fr" | "en" | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isPending, startTransition] = useTransition();

    const origin =
        typeof window !== "undefined" ? window.location.origin : "";

    const shareUrl = (lang: "fr" | "en") =>
        `${origin}/share/${currentShareId}?lang=${lang}`;

    const copyUrl = async (lang: "fr" | "en") => {
        try {
            await navigator.clipboard.writeText(shareUrl(lang));
            setCopiedLang(lang);
            setTimeout(() => setCopiedLang(null), 2000);
        } catch {
            setError("Impossible de copier le lien.");
        }
    };

    const handleGenerate = () => {
        setError(null);
        startTransition(async () => {
            try {
                const id = await generateShareLink();
                setCurrentShareId(id);
            } catch {
                setError("La génération du lien a échoué.");
            }
        });
    };

    const handleRevoke = () => {
        setError(null);
        startTransition(async () => {
            try {
                await revokeShareLink();
                setCurrentShareId(null);
            } catch {
                setError("La révocation du lien a échoué.");
            }
        });
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 sm:h-12 sm:w-12 dark:bg-sky-500/10 dark:text-sky-400">
                        <Globe className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                            Lien de partage public
                        </h2>
                        <p className="mt-1 max-w-xl text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            Partagez votre CV (FR ou EN) via une URL publique :
                            vos contacts y prévisualisent le document et le
                            téléchargent en PDF.
                        </p>
                    </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                    {currentShareId && (
                        <>
                            <button
                                type="button"
                                onClick={handleGenerate}
                                disabled={isPending}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition-colors hover:border-indigo-300 hover:text-indigo-600 disabled:opacity-60 sm:text-xs dark:border-slate-700 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:text-indigo-400"
                            >
                                <RefreshCw
                                    className={`h-3.5 w-3.5 ${isPending ? "animate-spin" : ""}`}
                                />
                                Régénérer
                            </button>
                            <button
                                type="button"
                                onClick={handleRevoke}
                                disabled={isPending}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-[11px] font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60 sm:text-xs dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-900 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                            >
                                <Trash2 className="h-3.5 w-3.5" />
                                Révoquer
                            </button>
                        </>
                    )}
                </div>
            </div>

            {error && (
                <p role="alert" className="mt-4 text-xs font-medium text-red-600 dark:text-red-400">
                    {error}
                </p>
            )}

            {currentShareId ? (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {(["fr", "en"] as const).map((lang) => (
                        <div
                            key={lang}
                            className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-900/60"
                        >
                            <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 sm:text-xs dark:text-slate-200">
                                    <Link2 className="h-3.5 w-3.5 text-indigo-500" />
                                    {lang === "fr" ? "CV Français" : "English Resume"}
                                </span>
                                <a
                                    href={shareUrl(lang)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 hover:text-indigo-700 sm:text-xs dark:text-indigo-400 dark:hover:text-indigo-300"
                                >
                                    <ExternalLink className="h-3 w-3" />
                                    Ouvrir
                                </a>
                            </div>
                            <p className="mt-2 truncate rounded-lg bg-white px-2.5 py-2 text-[11px] text-slate-500 dark:bg-slate-950 dark:text-slate-400">
                                {shareUrl(lang)}
                            </p>
                            <button
                                type="button"
                                onClick={() => copyUrl(lang)}
                                className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200"
                            >
                                {copiedLang === lang ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                )}
                                {copiedLang === lang ? "Copié !" : "Copier le lien"}
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900/60">
                    <p className="text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                        Aucun lien public actif. Générez-en un pour partager
                        votre CV en lecture seule.
                    </p>
                    <button
                        type="button"
                        onClick={handleGenerate}
                        disabled={isPending}
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isPending ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <Globe className="h-4 w-4" />
                        )}
                        Générer le lien public
                    </button>
                </div>
            )}
        </section>
    );
}
