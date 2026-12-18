/**
 * Page publique /share/[shareId] — affiche le CV partagé (aucune
 * authentification requise) avec prévisualisation PDF et bouton de
 * téléchargement (.pdf uniquement). Accessible via le lien de partage
 * généré depuis le dashboard ; désactivée si le lien est révoqué.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Logo } from "@/components/brand/Logo";

export const instant = false;

interface SharePageProps {
    params: Promise<{ shareId: string }>;
    searchParams: Promise<{ lang?: string }>;
}

interface ShareProfile {
    name?: unknown;
    title?: unknown;
}

function readProfile(profile: unknown): ShareProfile {
    return profile && typeof profile === "object"
        ? (profile as ShareProfile)
        : {};
}

export async function generateMetadata({
    params,
}: SharePageProps): Promise<Metadata> {
    const { shareId } = await params;

    return {
        title: "CV partagé · Luminara",
        robots: { index: false, follow: false },
        alternates: { canonical: `/share/${shareId}` },
    };
}

export default async function ShareResumePage({
    params,
    searchParams,
}: SharePageProps) {
    const { shareId } = await params;
    const { lang: langParam } = await searchParams;
    const lang = langParam === "en" ? "en" : "fr";

    const resume = await prisma.resume.findUnique({
        where: { shareId },
    });

    if (!resume) notFound();

    const profile =
        lang === "en"
            ? readProfile(resume.profileEn)
            : readProfile(resume.profileFr);
    const fallbackProfile = readProfile(resume.profileFr);
    const name =
        typeof profile.name === "string" && profile.name.trim()
            ? profile.name
            : (fallbackProfile.name as string | undefined) || "CV";
    const title =
        typeof profile.title === "string" && profile.title.trim()
            ? profile.title
            : (fallbackProfile.title as string | undefined) || "";

    const pdfUrl = `/api/cv/shared/${shareId}/pdf?lang=${lang}`;
    const otherLang = lang === "fr" ? "en" : "fr";

    return (
        <main className="relative min-h-screen overflow-hidden bg-slate-50 px-3 py-6 sm:px-6 sm:py-10 dark:bg-[#080F1D]">
            <div className="pointer-events-none absolute -left-40 -top-40 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl" />

            <div className="relative mx-auto w-full max-w-4xl">
                <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-xl shadow-slate-900/5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-slate-800 dark:bg-slate-950/90">
                    <div className="flex items-center gap-3">
                        <Logo className="h-10 w-10 rounded-xl shadow-lg shadow-indigo-600/25" />
                        <div>
                            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                                LUMINARA
                            </p>
                            <p className="text-[10px] font-medium tracking-[0.2em] text-slate-400">
                                CURRICULUM VITAE
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <div className="flex overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                            <Link
                                href={`?lang=fr`}
                                className={`px-3 py-2 text-xs font-semibold transition-colors ${lang === "fr"
                                        ? "bg-indigo-600 text-white"
                                        : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
                                    }`}
                            >
                                FR
                            </Link>
                            <Link
                                href={`?lang=${otherLang}`}
                                className={`px-3 py-2 text-xs font-semibold transition-colors ${lang === "en"
                                        ? "bg-violet-600 text-white"
                                        : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
                                    }`}
                            >
                                EN
                            </Link>
                        </div>

                        <a
                            href={`${pdfUrl}&download=1`}
                            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/25 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 sm:text-sm"
                        >
                            <Download className="h-4 w-4" />
                            {lang === "fr"
                                ? "Télécharger le PDF"
                                : "Download PDF"}
                        </a>
                    </div>
                </header>

                <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm sm:mt-6 sm:p-6 dark:border-slate-800 dark:bg-slate-950">
                    <h1 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl dark:text-white">
                        {name}
                    </h1>
                    {title && (
                        <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                            {title}
                        </p>
                    )}
                </section>

                <section className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 sm:mt-6 dark:border-slate-800 dark:bg-slate-950">
                    <iframe
                        src={`${pdfUrl}#view=FitH`}
                        title={lang === "fr" ? "Prévisualisation du CV" : "Resume preview"}
                        className="h-[75vh] min-h-125 w-full"
                    />
                </section>

                <footer className="mt-6 flex items-center justify-center gap-2 text-[10px] text-slate-400 sm:text-xs">
                    <span>
                        {lang === "fr"
                            ? "CV partagé via Luminara"
                            : "Resume shared via Luminara"}
                    </span>
                    <span>·</span>
                    <span>PDF</span>
                </footer>
            </div>
        </main>
    );
}
