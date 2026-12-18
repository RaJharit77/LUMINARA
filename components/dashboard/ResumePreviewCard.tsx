/**
 * Carte de prévisualisation d'une version du CV (fr | en) :
 * pointe vers GET /api/cv/pdf?lang=… qui génère le PDF à la demande.
 */
import { Download, FileText, Languages, ArrowUpRight } from "lucide-react";

export function ResumePreviewCard({ lang }: { lang: "fr" | "en" }) {
    const isFr = lang === "fr";
    return (
        <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl sm:p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-2">
                <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${isFr
                            ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400"
                            : "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400"
                        }`}
                >
                    {isFr ? (
                        <FileText className="h-5 w-5 sm:h-6 sm:w-6" />
                    ) : (
                        <Languages className="h-5 w-5 sm:h-6 sm:w-6" />
                    )}
                </div>
                <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold sm:px-3 sm:text-xs ${isFr
                            ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400"
                            : "bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400"
                        }`}
                >
                    {isFr ? "Version principale" : "International"}
                </span>
            </div>

            <div className="mt-4 flex-1 sm:mt-5">
                <h3 className="text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                    {isFr ? "CV Français" : "English Resume"}
                </h3>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm dark:text-slate-400">
                    {isFr ? "Curriculum Vitae · Français" : "Curriculum Vitae · English"}
                </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 sm:mt-5 sm:pt-4 dark:border-slate-800">
                <span className="text-[10px] font-medium text-slate-400 sm:text-xs">
                    PDF · A4
                </span>
                <a
                    href={`/api/cv/pdf?lang=${lang}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-semibold text-white transition-colors sm:gap-2 sm:px-4 sm:py-2.5 sm:text-xs ${isFr
                            ? "bg-indigo-600 hover:bg-indigo-700"
                            : "bg-violet-600 hover:bg-violet-700"
                        }`}
                >
                    <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    {isFr ? "Prévisualiser" : "Preview"}
                    <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                </a>
            </div>
        </article>
    );
}