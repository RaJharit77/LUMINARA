/**
 * Import d'un CV existant (client) : upload PDF/DOCX/TXT vers
 * POST /api/cv/import (extraction + structuration Mistral), aperçu des
 * données détectées, puis application via `applyImportedResume` avec
 * option de traduction EN (DeepL).
 */
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    FileUp,
    Loader2,
    AlertCircle,
    CheckCircle2,
    Upload,
    Languages,
    RotateCcw,
} from "lucide-react";
import { applyImportedResume } from "@/app/dashboard/actions";

interface ParsedResume {
    profile: {
        name?: string;
        title?: string;
        email?: string;
        phone?: string;
        address?: string;
        summary?: string;
        linkedin?: string;
        github?: string;
        portfolio?: string;
    };
    experiences: { title?: string; company?: string }[];
    education: { degree?: string; school?: string }[];
    skills: string[];
    languages: { name?: string; level?: string }[];
    interests: string[];
}

export function ImportResumeCard({ lang = "fr" }: { lang?: "fr" | "en" }) {
    const router = useRouter();
    const isFr = lang === "fr";

    const inputRef = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [isApplying, setIsApplying] = useState(false);
    const [parsed, setParsed] = useState<ParsedResume | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [translateToEnglish, setTranslateToEnglish] = useState(false);
    const [applied, setApplied] = useState(false);

    const reset = () => {
        setFile(null);
        setParsed(null);
        setError(null);
        setApplied(false);
        setTranslateToEnglish(false);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleUpload = async () => {
        if (!file) return;
        setIsUploading(true);
        setError(null);
        setParsed(null);
        setApplied(false);

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("lang", "fr");

            const response = await fetch("/api/cv/import", {
                method: "POST",
                body: formData,
            });

            const payload = (await response.json()) as {
                data?: ParsedResume;
                error?: string;
            };

            if (!response.ok || !payload.data) {
                setError(payload.error ?? (isFr ? "Import impossible." : "Import failed."));
                return;
            }

            setParsed(payload.data);
        } catch (err) {
            console.error("Import error:", err);
            setError(isFr ? "Erreur pendant l'import." : "Error during import.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleApply = async () => {
        if (!parsed) return;

        const confirmMessage = isFr
            ? "Le contenu français actuel du CV sera remplacé par les données importées. Continuer ?"
            : "The current French resume content will be replaced by the imported data. Continue?";
        if (!window.confirm(confirmMessage)) return;

        setIsApplying(true);
        setError(null);

        try {
            await applyImportedResume(parsed, translateToEnglish);
            setApplied(true);
            router.refresh();
        } catch (err) {
            console.error("Apply import error:", err);
            setError(isFr ? "Impossible d'appliquer l'import." : "Could not apply the import.");
        } finally {
            setIsApplying(false);
        }
    };

    const countExperiences = parsed?.experiences.length ?? 0;
    const countEducation = parsed?.education.length ?? 0;

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-2 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:h-10 sm:w-10 dark:bg-emerald-500/10 dark:text-emerald-400">
                    <FileUp className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                    <h2 className="text-[13px] font-bold text-slate-900 sm:text-sm dark:text-white">
                        {isFr
                            ? "Importer un CV existant"
                            : "Import an existing resume"}
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:mt-1 sm:text-xs dark:text-slate-400">
                        {isFr
                            ? "PDF, DOCX ou TXT (max 5 Mo). L'IA extrait et structure vos informations, puis vous gardez la main pour tout améliorer."
                            : "PDF, DOCX or TXT (max 5 MB). The AI extracts and structures your information, then you stay in control to improve everything."}
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-3 py-3 text-[11px] font-semibold text-slate-600 transition-colors hover:border-emerald-400 hover:bg-emerald-50/50 sm:text-xs dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500/40 dark:hover:bg-emerald-500/5">
                    <Upload className="h-3.5 w-3.5" />
                    <span className="truncate">
                        {file
                            ? file.name
                            : isFr
                              ? "Choisir un fichier…"
                              : "Choose a file…"}
                    </span>
                    <input
                        ref={inputRef}
                        type="file"
                        accept=".pdf,.docx,.txt,application/pdf"
                        className="hidden"
                        onChange={(event) => {
                            setFile(event.target.files?.[0] ?? null);
                            setParsed(null);
                            setError(null);
                            setApplied(false);
                        }}
                    />
                </label>

                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={!file || isUploading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-semibold text-white shadow-md shadow-emerald-600/20 transition-all hover:-translate-y-0.5 hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isUploading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <FileUp className="h-3.5 w-3.5" />
                    )}
                    {isUploading
                        ? isFr
                            ? "Analyse en cours…"
                            : "Analyzing…"
                        : isFr
                          ? "Analyser avec l'IA"
                          : "Analyze with AI"}
                </button>
            </div>

            {error && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p className="text-[11px] font-medium sm:text-xs">{error}</p>
                </div>
            )}

            {parsed && (
                <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/40">
                    <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
                                {parsed.profile.name?.trim() ||
                                    (isFr ? "Nom non détecté" : "Name not detected")}
                            </p>
                            <p className="text-[11px] text-slate-500 sm:text-xs dark:text-slate-400">
                                {parsed.profile.title?.trim() || "—"}
                            </p>
                        </div>
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" />
                            {isFr ? "Prêt à importer" : "Ready to import"}
                        </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                        {[
                            {
                                label: isFr ? "expériences" : "experiences",
                                count: countExperiences,
                            },
                            {
                                label: isFr ? "formations" : "education",
                                count: countEducation,
                            },
                            {
                                label: isFr ? "compétences" : "skills",
                                count: parsed.skills.length,
                            },
                            {
                                label: isFr ? "langues" : "languages",
                                count: parsed.languages.length,
                            },
                        ]
                            .filter((item) => item.count > 0)
                            .map((item) => (
                                <span
                                    key={item.label}
                                    className="rounded-full bg-white px-2.5 py-1 text-[10px] font-medium text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700"
                                >
                                    {item.count} {item.label}
                                </span>
                            ))}
                    </div>

                    <label className="mt-3 flex cursor-pointer items-center gap-2 text-[11px] font-medium text-slate-600 sm:text-xs dark:text-slate-300">
                        <input
                            type="checkbox"
                            checked={translateToEnglish}
                            onChange={(event) =>
                                setTranslateToEnglish(event.target.checked)
                            }
                            className="h-3.5 w-3.5 rounded border-slate-300 accent-violet-600"
                        />
                        <Languages className="h-3.5 w-3.5 text-violet-500" />
                        {isFr
                            ? "Traduire aussi vers l'anglais (DeepL)"
                            : "Also translate to English (DeepL)"}
                    </label>

                    <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <button
                            type="button"
                            onClick={handleApply}
                            disabled={isApplying}
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isApplying ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                            )}
                            {isApplying
                                ? isFr
                                    ? "Import en cours…"
                                    : "Importing…"
                                : isFr
                                  ? "Importer dans mon CV"
                                  : "Import into my resume"}
                        </button>
                        <button
                            type="button"
                            onClick={reset}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            {isFr ? "Annuler" : "Cancel"}
                        </button>
                    </div>

                    {applied && (
                        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {isFr
                                ? "CV importé ! Retrouvez-le dans l'éditeur ci-dessous pour l'améliorer."
                                : "Resume imported! Find it in the editor below to improve it."}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
