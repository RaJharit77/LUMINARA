"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
    DatabaseBackup,
    Download,
    Upload,
    Loader2,
    AlertCircle,
    CheckCircle2,
} from "lucide-react";
import { exportResumeBackup, restoreResumeBackup } from "@/app/dashboard/actions";

/**
 * Carte « Sauvegarde & restauration » : export du CV complet en JSON
 * (FR + EN + design) et restauration depuis un fichier exporté.
 */
export function BackupCard() {
    const router = useRouter();
    const inputRef = useRef<HTMLInputElement>(null);

    const [isExporting, setIsExporting] = useState(false);
    const [isRestoring, setIsRestoring] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [restored, setRestored] = useState(false);

    const handleExport = async () => {
        setIsExporting(true);
        setError(null);
        try {
            const backup = await exportResumeBackup();
            const blob = new Blob([JSON.stringify(backup, null, 2)], {
                type: "application/json",
            });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `luminara-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error("Backup export error:", err);
            setError("L'export de la sauvegarde a échoué.");
        } finally {
            setIsExporting(false);
        }
    };

    const handleRestore = async (file: File) => {
        setError(null);
        setRestored(false);

        try {
            const parsed: unknown = JSON.parse(await file.text());

            if (
                !window.confirm(
                    "Le contenu actuel du CV (FR, EN et design) sera entièrement remplacé par cette sauvegarde. Continuer ?"
                )
            ) {
                return;
            }

            setIsRestoring(true);
            await restoreResumeBackup(parsed);
            setRestored(true);
            router.refresh();
        } catch (err) {
            console.error("Backup restore error:", err);
            setError(
                err instanceof Error && err.message === "Fichier de sauvegarde invalide"
                    ? "Ce fichier n'est pas une sauvegarde Luminara valide."
                    : "La restauration a échoué."
            );
        } finally {
            setIsRestoring(false);
            if (inputRef.current) inputRef.current.value = "";
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start gap-2 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600 sm:h-10 sm:w-10 dark:bg-sky-500/10 dark:text-sky-400">
                    <DatabaseBackup className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div>
                    <h2 className="text-[13px] font-bold text-slate-900 sm:text-sm dark:text-white">
                        Sauvegarde &amp; restauration
                    </h2>
                    <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:mt-1 sm:text-xs dark:text-slate-400">
                        Exportez l&apos;intégralité de vos CV (FR, EN et design) en JSON,
                        ou restaurez une sauvegarde précédente.
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                <button
                    type="button"
                    onClick={handleExport}
                    disabled={isExporting || isRestoring}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-sky-600/20 transition-all hover:-translate-y-0.5 hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isExporting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Download className="h-3.5 w-3.5" />
                    )}
                    {isExporting ? "Export en cours…" : "Exporter la sauvegarde"}
                </button>

                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    disabled={isExporting || isRestoring}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                    {isRestoring ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                        <Upload className="h-3.5 w-3.5" />
                    )}
                    {isRestoring ? "Restauration…" : "Restaurer un fichier"}
                </button>

                <input
                    ref={inputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) handleRestore(file);
                    }}
                />
            </div>

            {error && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-red-700 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <p className="text-[11px] font-medium sm:text-xs">{error}</p>
                </div>
            )}

            {restored && (
                <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Sauvegarde restaurée avec succès.
                </p>
            )}
        </section>
    );
}
