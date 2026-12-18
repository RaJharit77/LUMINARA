/**
 * Paramètres de design du CV (client) : galerie des 4 modèles avec
 * aperçus, couleur d'accent, ordre des sections et masquage des sections.
 * La sauvegarde passe par la server action `updateResumeSettings`.
 */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
    Palette,
    LayoutTemplate,
    ArrowUp,
    ArrowDown,
    Check,
    Eye,
    EyeOff,
    Loader2,
    Sparkles,
    Info,
} from "lucide-react";
import {
    updateResumeSettings,
} from "@/app/dashboard/actions";
import {
    DEFAULT_ACCENT_COLOR,
    DEFAULT_SECTION_ORDER,
    TEMPLATE_IDS,
    type SectionKey,
    type TemplateId,
} from "@/types/resume";

const ACCENT_PRESETS = [
    "#4F46E5",
    "#0284C7",
    "#0F766E",
    "#B91C1C",
    "#C2410C",
    "#7C3AED",
    "#BE185D",
    "#0F172A",
];

const TEMPLATE_INFO: Record<
    TemplateId,
    { nameFr: string; nameEn: string; descFr: string; descEn: string }
> = {
    modern: {
        nameFr: "Moderne",
        nameEn: "Modern",
        descFr: "En-tête contrasté, badges de compétences, style dynamique.",
        descEn: "Contrasted header, skill badges, dynamic style.",
    },
    classic: {
        nameFr: "Classique",
        nameEn: "Classic",
        descFr: "Élégance intemporelle, police serif, en-tête centré.",
        descEn: "Timeless elegance, serif font, centered header.",
    },
    minimal: {
        nameFr: "Minimal",
        nameEn: "Minimal",
        descFr: "Épuré et aéré, hiérarchie discrète, très lisible.",
        descEn: "Clean and airy, subtle hierarchy, very readable.",
    },
    sidebar: {
        nameFr: "Colonne latérale",
        nameEn: "Sidebar",
        descFr: "Colonne colorée avec contacts et compétences, idéal 1 page.",
        descEn: "Colored column with contacts and skills, ideal 1 page.",
    },
};

const SECTION_LABELS: Record<SectionKey, { fr: string; en: string }> = {
    summary: { fr: "Profil professionnel", en: "Professional summary" },
    experiences: { fr: "Expériences", en: "Experience" },
    education: { fr: "Formation", en: "Education" },
    skills: { fr: "Compétences", en: "Skills" },
    languages: { fr: "Langues", en: "Languages" },
    interests: { fr: "Centres d'intérêt", en: "Interests" },
};

function TemplatePreview({
    id,
    accent,
    active,
}: {
    id: TemplateId;
    accent: string;
    active: boolean;
}) {
    const line = (w: string, extra = "") =>
        `h-1.5 rounded-full bg-slate-300 ${extra} ${w}`;
    const lineInk = (w: string) => `h-1.5 rounded-full bg-slate-600 ${w}`;

    if (id === "modern") {
        return (
            <div className="flex h-full flex-col gap-1.5 rounded-lg bg-white p-2 shadow-inner ring-1 ring-slate-200">
                <div
                    className="flex items-center gap-1.5 rounded p-1.5"
                    style={{ backgroundColor: "#0F172A" }}
                >
                    <div
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: accent }}
                    />
                    <div className="h-1.5 w-10 rounded-full bg-white/80" />
                </div>
                <div className={lineInk("w-8")} />
                <div className={line("w-full")} />
                <div className={line("w-3/4")} />
                <div className="flex gap-1">
                    <div
                        className="h-2 w-6 rounded-sm"
                        style={{ backgroundColor: `${accent}33` }}
                    />
                    <div
                        className="h-2 w-6 rounded-sm"
                        style={{ backgroundColor: `${accent}33` }}
                    />
                </div>
            </div>
        );
    }

    if (id === "classic") {
        return (
            <div className="flex h-full flex-col items-center gap-1.5 rounded-lg bg-white p-2 shadow-inner ring-1 ring-slate-200">
                <div className={lineInk("w-12")} />
                <div className={line("w-8")} />
                <div
                    className="h-0.5 w-10"
                    style={{ backgroundColor: accent }}
                />
                <div className={line("w-full")} />
                <div className={line("w-full")} />
                <div className={line("w-2/3")} />
            </div>
        );
    }

    if (id === "minimal") {
        return (
            <div className="flex h-full flex-col gap-1.5 rounded-lg bg-white p-2 shadow-inner ring-1 ring-slate-200">
                <div className="flex items-end justify-between border-b border-slate-200 pb-1">
                    <div className={lineInk("w-10")} />
                    <div
                        className="h-1 w-4"
                        style={{ backgroundColor: accent }}
                    />
                </div>
                <div className={line("w-full")} />
                <div className={line("w-3/4")} />
                <div className={line("w-full")} />
            </div>
        );
    }

    return (
        <div className="flex h-full gap-1.5 rounded-lg bg-white p-1 shadow-inner ring-1 ring-slate-200">
            <div
                className="flex w-1/3 flex-col items-center gap-1 rounded p-1"
                style={{ backgroundColor: active ? accent : `${accent}CC` }}
            >
                <div className="h-2.5 w-2.5 rounded-full bg-white/80" />
                <div className="h-1 w-full rounded-full bg-white/50" />
                <div className="h-1 w-2/3 rounded-full bg-white/50" />
            </div>
            <div className="flex flex-1 flex-col gap-1 pt-1">
                <div className={lineInk("w-3/4")} />
                <div className={line("w-full")} />
                <div className={line("w-2/3")} />
            </div>
        </div>
    );
}

export function DesignSettings({
    template: initialTemplate,
    accentColor: initialAccent,
    sectionOrder: initialOrder,
    hiddenSections: initialHidden,
    lang = "fr",
}: {
    template: TemplateId;
    accentColor: string;
    sectionOrder: SectionKey[];
    hiddenSections: SectionKey[];
    lang?: "fr" | "en";
}) {
    const router = useRouter();
    const isFr = lang === "fr";

    const [template, setTemplate] = useState<TemplateId>(initialTemplate);
    const [accent, setAccent] = useState(initialAccent || DEFAULT_ACCENT_COLOR);
    const [order, setOrder] = useState<SectionKey[]>(
        initialOrder.length ? initialOrder : DEFAULT_SECTION_ORDER
    );
    const [hidden, setHidden] = useState<SectionKey[]>(initialHidden);
    const [isSaving, setIsSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const moveSection = (index: number, direction: -1 | 1) => {
        const target = index + direction;
        if (target < 0 || target >= order.length) return;
        const next = [...order];
        [next[index], next[target]] = [next[target], next[index]];
        setOrder(next);
        setSaved(false);
    };

    const toggleHidden = (key: SectionKey) => {
        setHidden((current) =>
            current.includes(key)
                ? current.filter((item) => item !== key)
                : [...current, key]
        );
        setSaved(false);
    };

    const handleSave = async () => {
        setIsSaving(true);
        setError(null);
        try {
            await updateResumeSettings({
                template,
                accentColor: accent,
                sectionOrder: order,
                hiddenSections: hidden,
            });
            setSaved(true);
            router.refresh();
            setTimeout(() => setSaved(false), 3000);
        } catch (err) {
            console.error("Design update error:", err);
            setError(isFr ? "Échec de l'enregistrement." : "Failed to save.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-2 sm:gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-10 sm:w-10 dark:bg-indigo-500/10 dark:text-indigo-400">
                        <LayoutTemplate className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                    <div>
                        <h2 className="text-[13px] font-bold text-slate-900 sm:text-sm dark:text-white">
                            {isFr
                                ? "Choisissez votre modèle"
                                : "Choose your template"}
                        </h2>
                        <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:mt-1 sm:text-xs dark:text-slate-400">
                            {isFr
                                ? "Le modèle s'applique aux versions FR et EN, avant ou après la rédaction."
                                : "The template applies to both FR and EN versions, before or after writing."}
                        </p>
                    </div>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:grid-cols-4 sm:gap-4">
                {TEMPLATE_IDS.map((id) => {
                    const info = TEMPLATE_INFO[id];
                    const active = template === id;
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={() => {
                                setTemplate(id);
                                setSaved(false);
                            }}
                            className={`flex flex-col rounded-2xl border p-2.5 text-left transition-all sm:p-3 ${
                                active
                                    ? "border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-500/20 dark:border-indigo-400 dark:bg-indigo-500/10"
                                    : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-950/40"
                            }`}
                            aria-pressed={active}
                        >
                            <div className="h-20 sm:h-24">
                                <TemplatePreview
                                    id={id}
                                    accent={accent}
                                    active={active}
                                />
                            </div>
                            <div className="mt-2 flex items-center justify-between gap-1">
                                <span className="text-[11px] font-bold text-slate-800 sm:text-xs dark:text-slate-100">
                                    {isFr ? info.nameFr : info.nameEn}
                                </span>
                                {active && (
                                    <Check className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                                )}
                            </div>
                            <p className="mt-0.5 text-[10px] leading-4 text-slate-500 sm:text-[11px] dark:text-slate-400">
                                {isFr ? info.descFr : info.descEn}
                            </p>
                        </button>
                    );
                })}
            </div>

            <div className="mt-5 grid gap-5 lg:grid-cols-2">
                <div>
                    <div className="mb-2.5 flex items-center gap-2">
                        <Palette className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[11px] font-semibold text-slate-700 sm:text-xs dark:text-slate-300">
                            {isFr ? "Couleur d'accent" : "Accent color"}
                        </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {ACCENT_PRESETS.map((color) => (
                            <button
                                key={color}
                                type="button"
                                onClick={() => {
                                    setAccent(color);
                                    setSaved(false);
                                }}
                                className={`h-7 w-7 rounded-full border-2 transition-transform hover:scale-110 ${
                                    accent.toLowerCase() === color.toLowerCase()
                                        ? "border-slate-900 ring-2 ring-slate-300 dark:border-white"
                                        : "border-transparent"
                                }`}
                                style={{ backgroundColor: color }}
                                aria-label={color}
                            />
                        ))}
                        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 px-2 py-1.5 text-[10px] font-medium text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800">
                            <input
                                type="color"
                                value={accent}
                                onChange={(event) => {
                                    setAccent(event.target.value);
                                    setSaved(false);
                                }}
                                className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                            />
                            {isFr ? "Perso." : "Custom"}
                        </label>
                    </div>
                </div>

                <div>
                    <div className="mb-2.5 flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[11px] font-semibold text-slate-700 sm:text-xs dark:text-slate-300">
                            {isFr
                                ? "Ordre des sections"
                                : "Section order"}
                        </span>
                    </div>
                    <ol className="space-y-1.5">
                        {order.map((key, index) => (
                            <li
                                key={key}
                                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/60 px-2.5 py-1.5 dark:border-slate-800 dark:bg-slate-950/40"
                            >
                                <span className="text-[11px] font-medium text-slate-700 sm:text-xs dark:text-slate-300">
                                    {isFr
                                        ? SECTION_LABELS[key].fr
                                        : SECTION_LABELS[key].en}
                                </span>
                                <span className="flex gap-1">
                                    <button
                                        type="button"
                                        onClick={() => toggleHidden(key)}
                                        className={`rounded-md p-1 transition-colors ${
                                            hidden.includes(key)
                                                ? "text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                                                : "text-emerald-600 hover:bg-slate-200 dark:text-emerald-400 dark:hover:bg-slate-700"
                                        }`}
                                        title={
                                            hidden.includes(key)
                                                ? isFr
                                                    ? "Afficher dans le PDF"
                                                    : "Show in PDF"
                                                : isFr
                                                  ? "Masquer dans le PDF"
                                                  : "Hide from PDF"
                                        }
                                        aria-pressed={hidden.includes(key)}
                                    >
                                        {hidden.includes(key) ? (
                                            <EyeOff className="h-3 w-3" />
                                        ) : (
                                            <Eye className="h-3 w-3" />
                                        )}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveSection(index, -1)}
                                        disabled={index === 0}
                                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-700"
                                        aria-label={isFr ? "Monter" : "Move up"}
                                    >
                                        <ArrowUp className="h-3 w-3" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => moveSection(index, 1)}
                                        disabled={index === order.length - 1}
                                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-200 disabled:opacity-30 dark:hover:bg-slate-700"
                                        aria-label={
                                            isFr ? "Descendre" : "Move down"
                                        }
                                    >
                                        <ArrowDown className="h-3 w-3" />
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>

            <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800">
                <p className="flex items-center gap-1.5 text-[10px] text-slate-400 sm:text-[11px]">
                    <Info className="h-3 w-3 shrink-0" />
                    {isFr
                        ? "Aperçu immédiat via les boutons « Prévisualiser » ci-dessus."
                        : "Instant preview via the \"Preview\" buttons above."}
                </p>
                <div className="flex items-center gap-2">
                    {saved && (
                        <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                            {isFr ? "Enregistré ✓" : "Saved ✓"}
                        </span>
                    )}
                    {error && (
                        <span className="text-[11px] font-medium text-red-500">
                            {error}
                        </span>
                    )}
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={isSaving}
                        className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {isSaving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                            <Check className="h-3.5 w-3.5" />
                        )}
                        {isSaving
                            ? isFr
                                ? "Enregistrement..."
                                : "Saving..."
                            : isFr
                              ? "Appliquer ce design"
                              : "Apply this design"}
                    </button>
                </div>
            </div>
        </section>
    );
}
