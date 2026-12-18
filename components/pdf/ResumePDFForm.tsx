"use client";

import {
    useRef,
    useState,
    type ElementType,
    type ReactNode,
} from "react";
import {
    useForm,
    useFieldArray,
    useWatch,
    Controller,
    type Control,
    type UseFormRegister,
    type UseFormSetValue,
    type UseFormWatch,
} from "react-hook-form";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import {
    improveWithAI,
    updateResume,
    translateFromFrench,
} from "@/app/dashboard/actions";
import type { ImproveTone } from "@/lib/ai";
import {
    normalizeResume,
    type ResumeData,
    type ResumeFormInitialData,
    type ResumeFormValues,
} from "@/types/resume";
import {
    openGoogleDrivePicker,
    convertGoogleDriveUrl,
} from "@/lib/google-drive";
import {
    UserRound,
    BriefcaseBusiness,
    GraduationCap,
    Code2,
    Languages,
    Heart,
    Plus,
    Trash2,
    Save,
    Globe,
    Mail,
    Phone,
    MapPin,
    ExternalLink,
    FileText,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ChevronRight,
    CalendarDays,
    RotateCcw,
    Upload,
    ImageIcon,
    X,
    Sparkles,
    Link2,
} from "lucide-react";

type Language = "fr" | "en";
type FeedbackStatus = "success" | "error" | null;

const translations = {
    fr: {
        profile: "Informations personnelles",
        profileDescription:
            "Présentez votre identité, votre photo et vos coordonnées.",
        experiences: "Expériences professionnelles",
        experienceDescription:
            "Présentez votre parcours et vos principales réalisations.",
        education: "Formation académique",
        educationDescription:
            "Ajoutez vos diplômes et votre parcours académique.",
        skills: "Compétences techniques",
        skillsDescription: "Présentez vos technologies et expertises.",
        languages: "Langues",
        languagesDescription: "Indiquez les langues que vous maîtrisez.",
        interests: "Centres d'intérêt",
        interestsDescription: "Partagez vos centres d'intérêt.",
        name: "Nom complet",
        title: "Titre professionnel",
        email: "Adresse e-mail",
        phone: "Numéro de téléphone",
        address: "Localisation",
        summary: "Profil professionnel",
        linkedin: "Profil LinkedIn",
        github: "Profil GitHub",
        portfolio: "Portfolio personnel",
        experienceTitle: "Intitulé du poste",
        company: "Entreprise / Organisation",
        period: "Période",
        description: "Missions et réalisations",
        degree: "Diplôme / Formation",
        school: "Établissement",
        year: "Année",
        languageName: "Langue",
        languageLevel: "Niveau",
        skillPlaceholder: "React, Next.js, TypeScript...",
        interestPlaceholder: "Technologie, musique, lecture...",
        addExperience: "Ajouter une expérience",
        addEducation: "Ajouter une formation",
        addLanguage: "Ajouter une langue",
        remove: "Supprimer",
        save: "Enregistrer",
        saving: "Enregistrement...",
        reset: "Réinitialiser",
        translate: "Traduire FR → EN",
        translating: "Traduction...",
        saved: "Modifications enregistrées avec succès.",
        error: "Une erreur est survenue.",
        tab: "Éditeur de CV",
        subtitle: "Complétez et personnalisez votre curriculum vitae.",
        descriptionHint: "Une réalisation par ligne.",
        skillsHint: "Séparez chaque compétence par une virgule.",
        interestsHint: "Séparez chaque centre d'intérêt par une virgule.",
        aiImprove: "Améliorer avec l'IA",
        aiImproving: "Amélioration...",
        aiToneLabel: "Style IA",
        aiToneProfessional: "Professionnel",
        aiToneConcise: "Concis",
        aiToneImpact: "Impact",
        aiEmpty: "Écrivez d'abord un texte à améliorer.",
        aiError: "L'amélioration par IA a échoué.",
        progress: "Complétion du CV",
        empty: "Aucun élément ajouté.",
        french: "Français",
        english: "Anglais",
        version: "Version française",
        versionEn: "Version anglaise",
        unsaved: "Modifications non enregistrées.",
        upToDate: "Toutes les modifications sont enregistrées.",
        language: "Langue du document",
        experience: "Expérience",
        formation: "Formation",
        photoTitle: "Photo de profil",
        photoLocal: "Depuis l'ordinateur",
        photoDrive: "Depuis Google Drive",
        photoDriveLoading: "Ouverture…",
        photoRemove: "Retirer",
        photoHint: "Carré recommandé · Max 2 Mo · Apparaîtra dans le PDF.",
        photoUrlToggle: "Coller une URL Drive",
        photoUrlHide: "Masquer l'URL",
        photoUrlPlaceholder: "https://drive.google.com/file/d/.../view",
        photoUrlOk: "OK",
        driveError: "URL Google Drive invalide.",
        drivePickerError: "Impossible d'ouvrir Google Drive.",
        photoTypeError: "Veuillez sélectionner une image.",
        photoSizeError: "Image trop lourde (max 2 Mo).",
        photoReadError: "Impossible de lire l'image.",
    },
    en: {
        profile: "Personal Information",
        profileDescription: "Present your identity, photo and contact details.",
        experiences: "Professional Experience",
        experienceDescription: "Showcase your career and main achievements.",
        education: "Education",
        educationDescription: "Add your degrees and academic background.",
        skills: "Technical Skills",
        skillsDescription: "Present your technologies and areas of expertise.",
        languages: "Languages",
        languagesDescription: "List the languages you speak.",
        interests: "Interests",
        interestsDescription: "Share your interests.",
        name: "Full name",
        title: "Professional title",
        email: "Email address",
        phone: "Phone number",
        address: "Location",
        summary: "Professional summary",
        linkedin: "LinkedIn profile",
        github: "GitHub profile",
        portfolio: "Personal portfolio",
        experienceTitle: "Job title",
        company: "Company / Organization",
        period: "Period",
        description: "Responsibilities and achievements",
        degree: "Degree / Qualification",
        school: "Institution",
        year: "Year",
        languageName: "Language",
        languageLevel: "Proficiency",
        skillPlaceholder: "React, Next.js, TypeScript...",
        interestPlaceholder: "Technology, music, reading...",
        addExperience: "Add experience",
        addEducation: "Add education",
        addLanguage: "Add language",
        remove: "Remove",
        save: "Save",
        saving: "Saving...",
        reset: "Reset",
        translate: "Translate FR → EN",
        translating: "Translating...",
        saved: "Changes saved successfully.",
        error: "An error occurred.",
        tab: "Resume Editor",
        subtitle: "Complete and customize your resume.",
        descriptionHint: "One achievement per line.",
        skillsHint: "Separate each skill with a comma.",
        interestsHint: "Separate each interest with a comma.",
        aiImprove: "Improve with AI",
        aiImproving: "Improving...",
        aiToneLabel: "AI style",
        aiToneProfessional: "Professional",
        aiToneConcise: "Concise",
        aiToneImpact: "Impact",
        aiEmpty: "Write something to improve first.",
        aiError: "AI improvement failed.",
        progress: "Resume completion",
        empty: "No items added yet.",
        french: "French",
        english: "English",
        version: "English version",
        versionEn: "English version",
        unsaved: "You have unsaved changes.",
        upToDate: "All changes have been saved.",
        language: "Document language",
        experience: "Experience",
        formation: "Education",
        photoTitle: "Profile photo",
        photoLocal: "From your computer",
        photoDrive: "From Google Drive",
        photoDriveLoading: "Opening…",
        photoRemove: "Remove",
        photoHint: "Square recommended · Max 2 MB · Will appear in the PDF.",
        photoUrlToggle: "Paste Drive URL",
        photoUrlHide: "Hide URL",
        photoUrlPlaceholder: "https://drive.google.com/file/d/.../view",
        photoUrlOk: "OK",
        driveError: "Invalid Google Drive URL.",
        drivePickerError: "Could not open Google Drive.",
        photoTypeError: "Please select an image.",
        photoSizeError: "Image too large (max 2 MB).",
        photoReadError: "Could not read image.",
    },
} as const;

const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-600 dark:hover:border-slate-600";

const labelClass =
    "mb-1.5 flex items-center gap-2 text-[11px] font-semibold text-slate-700 sm:mb-2 sm:text-xs dark:text-slate-300";

const secondaryButtonClass =
    "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-[11px] font-semibold text-slate-600 transition-all hover:border-slate-300 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:py-3 sm:text-xs dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800";

const addButtonClass =
    "mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-indigo-300 px-3 py-2.5 text-[11px] font-semibold text-indigo-600 transition-all hover:border-indigo-500 hover:bg-indigo-50 sm:mt-5 sm:w-auto sm:px-4 sm:py-3 sm:text-xs dark:border-indigo-500/30 dark:text-indigo-400 dark:hover:bg-indigo-500/10";

interface FieldProps {
    label: string;
    icon?: ElementType;
    children: ReactNode;
}

function Field({ label, icon: Icon, children }: FieldProps) {
    return (
        <div className="min-w-0">
            <div className={labelClass}>
                {Icon && <Icon className="h-3.5 w-3.5 text-slate-400" />}
                <span>{label}</span>
            </div>
            {children}
        </div>
    );
}

function SectionHeading({
    icon: Icon,
    title,
    description,
    count,
}: {
    icon: ElementType;
    title: string;
    description: string;
    count?: number;
}) {
    return (
        <div className="mb-5 flex items-start justify-between gap-2 sm:mb-6 sm:gap-3">
            <div className="flex min-w-0 items-start gap-2 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-10 sm:w-10 dark:bg-indigo-500/10 dark:text-indigo-400">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                    <h3 className="text-[13px] font-bold text-slate-900 sm:text-sm dark:text-white">
                        {title}
                    </h3>
                    <p className="mt-0.5 text-[11px] leading-5 text-slate-500 sm:mt-1 sm:text-xs dark:text-slate-400">
                        {description}
                    </p>
                </div>
            </div>
            {count !== undefined && (
                <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 sm:px-2.5 sm:py-1 sm:text-xs dark:bg-slate-800 dark:text-slate-300">
                    {count}
                </span>
            )}
        </div>
    );
}

function EditorCard({ children }: { children: ReactNode }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-colors sm:p-5 lg:p-6 dark:border-slate-800 dark:bg-slate-900">
            {children}
        </section>
    );
}

function EmptyState({ text }: { text: string }) {
    return (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-4 py-6 text-center sm:py-8 dark:border-slate-700">
            <FileText className="mb-2 h-6 w-6 text-slate-300 sm:mb-3 sm:h-7 sm:w-7 dark:text-slate-600" />
            <p className="text-[11px] text-slate-400 sm:text-xs">{text}</p>
        </div>
    );
}

const IMPROVE_TONES: { value: ImproveTone; labelKey: "aiToneProfessional" | "aiToneConcise" | "aiToneImpact" }[] = [
    { value: "professional", labelKey: "aiToneProfessional" },
    { value: "concise", labelKey: "aiToneConcise" },
    { value: "impact", labelKey: "aiToneImpact" },
];

function AiImproveButton({
    labels,
    disabled,
    onClick,
}: {
    labels: {
        improve: string;
        improving: string;
    };
    disabled: boolean;
    onClick: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1.5 text-[10px] font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50 sm:text-[11px] dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
        >
            <Sparkles className="h-3 w-3" />
            {disabled ? labels.improving : labels.improve}
        </button>
    );
}

function computeCompletion(resume: ResumeData): number {
    const checks: boolean[] = [
        Boolean(resume.profile.name?.trim()),
        Boolean(resume.profile.title?.trim()),
        Boolean(resume.profile.email?.trim()),
        Boolean(resume.profile.phone?.trim()),
        Boolean(resume.profile.address?.trim()),
        Boolean(resume.profile.summary?.trim()),
        Boolean(resume.profile.linkedin?.trim() || resume.profile.github?.trim()),
        resume.experiences.length > 0 &&
            resume.experiences.some(
                (exp) =>
                    exp.title?.trim() &&
                    (exp.company?.trim() || exp.description.some((d) => d?.trim()))
            ),
        resume.education.some((edu) => edu.degree?.trim()),
        resume.skills.filter((skill) => skill?.trim()).length >= 3,
        resume.languages.some((language) => language.name?.trim()),
    ];

    const done = checks.filter(Boolean).length;
    return Math.round((done / checks.length) * 100);
}

function CompletionBar({
    values,
    label,
}: {
    values: ResumeData;
    label: string;
}) {
    const progress = computeCompletion(values);

    return (
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm sm:px-4 dark:border-slate-800 dark:bg-slate-900">
            <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-slate-400 sm:text-[11px]">
                {label}
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                    className={`h-full rounded-full transition-all duration-500 ${
                        progress >= 80
                            ? "bg-emerald-500"
                            : progress >= 40
                              ? "bg-indigo-500"
                              : "bg-amber-400"
                    }`}
                    style={{ width: `${progress}%` }}
                />
            </div>
            <span className="shrink-0 text-[11px] font-bold tabular-nums text-slate-700 sm:text-xs dark:text-slate-200">
                {progress}%
            </span>
        </div>
    );
}

interface PhotoUploaderProps {
    value?: string;
    onChange: (value: string) => void;
    labels: {
        title: string;
        local: string;
        drive: string;
        driveLoading: string;
        remove: string;
        hint: string;
        urlToggle: string;
        urlHide: string;
        placeholder: string;
        ok: string;
        driveError: string;
        drivePickerError: string;
        typeError: string;
        sizeError: string;
        readError: string;
    };
}

function PhotoUploader({ value, onChange, labels }: PhotoUploaderProps) {
    const inputRef = useRef<HTMLInputElement>(null);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [urlValue, setUrlValue] = useState("");
    const [isLoadingDrive, setIsLoadingDrive] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLocalFile = (file: File) => {
        setError(null);
        if (!file.type.startsWith("image/")) {
            setError(labels.typeError);
            return;
        }
        if (file.size > 2 * 1024 * 1024) {
            setError(labels.sizeError);
            return;
        }
        const reader = new FileReader();
        reader.onload = () => onChange(reader.result as string);
        reader.onerror = () => setError(labels.readError);
        reader.readAsDataURL(file);
    };

    const handleDrivePicker = async () => {
        setError(null);
        setIsLoadingDrive(true);
        try {
            const url = await openGoogleDrivePicker();
            if (url) onChange(url);
        } catch (err) {
            console.error(err);
            setError(
                err instanceof Error ? err.message : labels.drivePickerError
            );
        } finally {
            setIsLoadingDrive(false);
        }
    };

    const applyManualUrl = () => {
        setError(null);
        const converted = convertGoogleDriveUrl(urlValue);
        if (!converted) {
            setError(labels.driveError);
            return;
        }
        onChange(converted);
        setUrlValue("");
        setShowUrlInput(false);
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-slate-50/50 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-900/30">
            <div className={labelClass}>
                <ImageIcon className="h-3.5 w-3.5 text-slate-400" />
                <span>{labels.title}</span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
                {/* Aperçu */}
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl border-2 border-dashed border-slate-300 bg-white sm:h-20 sm:w-20 dark:border-slate-700 dark:bg-slate-900">
                    {value ? (
                        <>
                            <Image
                                src={value}
                                alt={labels.title}
                                fill
                                unoptimized
                                sizes="80px"
                                className="object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => onChange("")}
                                className="absolute right-0 top-0 rounded-bl-lg bg-red-500 p-0.5 text-white hover:bg-red-600"
                                aria-label={labels.remove}
                            >
                                <X className="h-3 w-3" />
                            </button>
                        </>
                    ) : (
                        <ImageIcon className="absolute inset-0 m-auto h-6 w-6 text-slate-300 sm:h-8 sm:w-8 dark:text-slate-600" />
                    )}
                </div>

                <div className="flex-1 space-y-2">
                    <div className="flex flex-wrap gap-1.5 sm:gap-2">
                        <button
                            type="button"
                            onClick={() => inputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 sm:gap-2 sm:px-3 sm:py-2 sm:text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            <Upload className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            <span className="hidden xs:inline sm:inline">{labels.local}</span>
                            <span className="xs:hidden sm:hidden">Local</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleDrivePicker}
                            disabled={isLoadingDrive}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:gap-2 sm:px-3 sm:py-2 sm:text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            {isLoadingDrive ? (
                                <Loader2 className="h-3 w-3 animate-spin sm:h-3.5 sm:w-3.5" />
                            ) : (
                                <ImageIcon className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            )}
                            {isLoadingDrive ? labels.driveLoading : labels.drive}
                        </button>

                        <button
                            type="button"
                            onClick={() => setShowUrlInput((v) => !v)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-200 bg-transparent px-2.5 py-1.5 text-[10px] font-medium text-slate-500 hover:bg-slate-50 sm:px-3 sm:py-2 sm:text-[11px] dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                        >
                            <Link2 className="h-3 w-3" />
                            {showUrlInput ? labels.urlHide : labels.urlToggle}
                        </button>
                    </div>

                    {showUrlInput && (
                        <div className="flex gap-2">
                            <input
                                type="url"
                                value={urlValue}
                                onChange={(e) => setUrlValue(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        applyManualUrl();
                                    }
                                }}
                                placeholder={labels.placeholder}
                                className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] sm:px-3 sm:py-2 sm:text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                                type="button"
                                onClick={applyManualUrl}
                                className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-indigo-700 sm:px-3 sm:py-2 sm:text-xs"
                            >
                                {labels.ok}
                            </button>
                        </div>
                    )}

                    {error && <p className="text-[11px] text-red-500">{error}</p>}

                    <p className="text-[10px] text-slate-400 sm:text-[11px]">
                        {labels.hint}
                    </p>
                </div>
            </div>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleLocalFile(file);
                    e.target.value = "";
                }}
                className="hidden"
            />
        </div>
    );
}

function ProfileFields({
    lang,
    register,
    setValue,
    watch,
    tone,
}: {
    lang: Language;
    register: UseFormRegister<ResumeFormValues>;
    setValue: UseFormSetValue<ResumeFormValues>;
    watch: UseFormWatch<ResumeFormValues>;
    tone: ImproveTone;
}) {
    const t = translations[lang];
    const photo = watch(`${lang}.profile.photo`);
    const summary = watch(`${lang}.profile.summary`);
    const [isImproving, setIsImproving] = useState(false);

    const handleImproveSummary = async () => {
        const text = (summary ?? "").trim();
        if (!text) {
            window.alert(t.aiEmpty);
            return;
        }

        setIsImproving(true);
        try {
            const { lines } = await improveWithAI({
                kind: "summary",
                text: [text],
                lang,
                tone,
            });
            setValue(`${lang}.profile.summary`, lines.join(" "), {
                shouldDirty: true,
            });
        } catch (error) {
            console.error("AI summary improve error:", error);
            window.alert(t.aiError);
        } finally {
            setIsImproving(false);
        }
    };

    return (
        <EditorCard>
            <SectionHeading
                icon={UserRound}
                title={t.profile}
                description={t.profileDescription}
            />

            <div className="mb-5 sm:mb-6">
                <PhotoUploader
                    value={photo}
                    onChange={(dataUrl) =>
                        setValue(`${lang}.profile.photo`, dataUrl, {
                            shouldDirty: true,
                        })
                    }
                    labels={{
                        title: t.photoTitle,
                        local: t.photoLocal,
                        drive: t.photoDrive,
                        driveLoading: t.photoDriveLoading,
                        remove: t.photoRemove,
                        hint: t.photoHint,
                        urlToggle: t.photoUrlToggle,
                        urlHide: t.photoUrlHide,
                        placeholder: t.photoUrlPlaceholder,
                        ok: t.photoUrlOk,
                        driveError: t.driveError,
                        drivePickerError: t.drivePickerError,
                        typeError: t.photoTypeError,
                        sizeError: t.photoSizeError,
                        readError: t.photoReadError,
                    }}
                />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
                <Field label={t.name} icon={UserRound}>
                    <input
                        {...register(`${lang}.profile.name`)}
                        autoComplete="name"
                        className={inputClass}
                        placeholder="Rajoharitiana Raharison"
                    />
                </Field>

                <Field label={t.title}>
                    <input
                        {...register(`${lang}.profile.title`)}
                        className={inputClass}
                        placeholder={
                            lang === "fr"
                                ? "Développeur Front-end"
                                : "Front-end Developer"
                        }
                    />
                </Field>

                <Field label={t.email} icon={Mail}>
                    <input
                        type="email"
                        {...register(`${lang}.profile.email`)}
                        autoComplete="email"
                        className={inputClass}
                        placeholder="contact@example.com"
                    />
                </Field>

                <Field label={t.phone} icon={Phone}>
                    <input
                        type="tel"
                        {...register(`${lang}.profile.phone`)}
                        autoComplete="tel"
                        className={inputClass}
                        placeholder="+261 ..."
                    />
                </Field>

                <div className="sm:col-span-2">
                    <Field label={t.address} icon={MapPin}>
                        <input
                            {...register(`${lang}.profile.address`)}
                            autoComplete="address-level2"
                            className={inputClass}
                            placeholder="Antananarivo, Madagascar"
                        />
                    </Field>
                </div>

                <div className="sm:col-span-2">
                    <Field label={t.summary} icon={FileText}>
                        <textarea
                            {...register(`${lang}.profile.summary`)}
                            rows={5}
                            className={inputClass}
                            placeholder={
                                lang === "fr"
                                    ? "Présentez votre parcours, vos compétences et vos objectifs..."
                                    : "Describe your background, skills and goals..."
                            }
                        />
                        <AiImproveButton
                            labels={{
                                improve: t.aiImprove,
                                improving: t.aiImproving,
                            }}
                            disabled={isImproving}
                            onClick={handleImproveSummary}
                        />
                    </Field>
                </div>

                <Field label={t.linkedin} icon={FaLinkedin}>
                    <input
                        type="url"
                        {...register(`${lang}.profile.linkedin`)}
                        className={inputClass}
                        placeholder="https://linkedin.com/in/..."
                    />
                </Field>

                <Field label={t.github} icon={FaGithub}>
                    <input
                        type="url"
                        {...register(`${lang}.profile.github`)}
                        className={inputClass}
                        placeholder="https://github.com/..."
                    />
                </Field>

                <div className="sm:col-span-2">
                    <Field label={t.portfolio} icon={ExternalLink}>
                        <input
                            type="url"
                            {...register(`${lang}.profile.portfolio`)}
                            className={inputClass}
                            placeholder="https://yourportfolio.com"
                        />
                    </Field>
                </div>
            </div>
        </EditorCard>
    );
}

function ExperienceFields({
    lang,
    register,
    control,
    setValue,
    watch,
    tone,
}: {
    lang: Language;
    register: UseFormRegister<ResumeFormValues>;
    control: Control<ResumeFormValues>;
    setValue: UseFormSetValue<ResumeFormValues>;
    watch: UseFormWatch<ResumeFormValues>;
    tone: ImproveTone;
}) {
    const t = translations[lang];
    const name = lang === "fr" ? "fr.experiences" : "en.experiences";
    const { fields, append, remove } = useFieldArray({
        control,
        name,
        keyName: "fieldId",
    });
    const [improvingIndex, setImprovingIndex] = useState<number | null>(null);

    const handleImproveDescription = async (
        index: number,
        current: string[]
    ) => {
        const text = (current ?? []).filter((line) => line?.trim());
        if (text.length === 0) {
            window.alert(t.aiEmpty);
            return;
        }

        setImprovingIndex(index);
        try {
            const { lines } = await improveWithAI({
                kind: "experience",
                text,
                lang,
                tone,
            });
            setValue(`${name}.${index}.description` as const, lines, {
                shouldDirty: true,
            });
        } catch (error) {
            console.error("AI experience improve error:", error);
            window.alert(t.aiError);
        } finally {
            setImprovingIndex(null);
        }
    };

    return (
        <EditorCard>
            <SectionHeading
                icon={BriefcaseBusiness}
                title={t.experiences}
                description={t.experienceDescription}
                count={fields.length}
            />

            <div className="space-y-3 sm:space-y-4">
                {fields.length === 0 && <EmptyState text={t.empty} />}

                {fields.map((field, index) => (
                    <div
                        key={field.fieldId}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
                            <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[11px] font-bold text-indigo-700 sm:h-7 sm:w-7 sm:text-xs dark:bg-indigo-500/10 dark:text-indigo-400">
                                    {index + 1}
                                </span>
                                <span className="text-[11px] font-bold text-slate-700 sm:text-xs dark:text-slate-300">
                                    {t.experience} {index + 1}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium text-red-500 transition-colors hover:bg-red-50 sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-xs dark:hover:bg-red-500/10"
                            >
                                <Trash2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                                <span className="hidden sm:inline">{t.remove}</span>
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                            <Field label={t.experienceTitle}>
                                <input
                                    {...register(`${name}.${index}.title` as const)}
                                    className={inputClass}
                                    placeholder={t.experienceTitle}
                                />
                            </Field>

                            <Field label={t.company}>
                                <input
                                    {...register(`${name}.${index}.company` as const)}
                                    className={inputClass}
                                    placeholder={t.company}
                                />
                            </Field>

                            <div className="sm:col-span-2">
                                <Field label={t.period} icon={CalendarDays}>
                                    <input
                                        {...register(`${name}.${index}.period` as const)}
                                        className={inputClass}
                                        placeholder="2025 – 2026"
                                    />
                                </Field>
                            </div>

                            <div className="sm:col-span-2">
                                <Field label={t.description} icon={FileText}>
                                    <Controller
                                        control={control}
                                        name={`${name}.${index}.description` as const}
                                        render={({ field: controllerField }) => (
                                            <textarea
                                                value={(controllerField.value ?? []).join("\n")}
                                                onChange={(event) =>
                                                    controllerField.onChange(
                                                        event.target.value.split("\n")
                                                    )
                                                }
                                                onBlur={controllerField.onBlur}
                                                rows={4}
                                                className={inputClass}
                                                placeholder={t.descriptionHint}
                                            />
                                        )}
                                    />
                                    <AiImproveButton
                                        labels={{
                                            improve: t.aiImprove,
                                            improving: t.aiImproving,
                                        }}
                                        disabled={improvingIndex === index}
                                        onClick={() =>
                                            handleImproveDescription(
                                                index,
                                                watch(`${name}.${index}.description` as const) ?? []
                                            )
                                        }
                                    />
                                    <p className="mt-1.5 text-[10px] text-slate-400 sm:mt-2 sm:text-[11px]">
                                        {t.descriptionHint}
                                    </p>
                                </Field>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={() =>
                    append({
                        id: crypto.randomUUID(),
                        title: "",
                        company: "",
                        period: "",
                        description: [""],
                    })
                }
                className={addButtonClass}
            >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {t.addExperience}
            </button>
        </EditorCard>
    );
}

function EducationFields({
    lang,
    register,
    control,
}: {
    lang: Language;
    register: UseFormRegister<ResumeFormValues>;
    control: Control<ResumeFormValues>;
}) {
    const t = translations[lang];
    const name = lang === "fr" ? "fr.education" : "en.education";
    const { fields, append, remove } = useFieldArray({
        control,
        name,
        keyName: "fieldId",
    });

    return (
        <EditorCard>
            <SectionHeading
                icon={GraduationCap}
                title={t.education}
                description={t.educationDescription}
                count={fields.length}
            />

            <div className="space-y-3 sm:space-y-4">
                {fields.length === 0 && <EmptyState text={t.empty} />}

                {fields.map((field, index) => (
                    <div
                        key={field.fieldId}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                        <div className="mb-3 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
                            <div className="flex items-center gap-2">
                                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-100 text-[11px] font-bold text-indigo-700 sm:h-7 sm:w-7 sm:text-xs dark:bg-indigo-500/10 dark:text-indigo-400">
                                    {index + 1}
                                </span>
                                <span className="text-[11px] font-bold text-slate-700 sm:text-xs dark:text-slate-300">
                                    {t.formation} {index + 1}
                                </span>
                            </div>
                            <button
                                type="button"
                                onClick={() => remove(index)}
                                className="rounded-lg p-1.5 text-red-500 transition-colors hover:bg-red-50 sm:p-2 dark:hover:bg-red-500/10"
                                aria-label={`${t.remove} ${index + 1}`}
                            >
                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            </button>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                            <Field label={t.degree}>
                                <input
                                    {...register(`${name}.${index}.degree` as const)}
                                    className={inputClass}
                                    placeholder={t.degree}
                                />
                            </Field>

                            <Field label={t.school}>
                                <input
                                    {...register(`${name}.${index}.school` as const)}
                                    className={inputClass}
                                    placeholder={t.school}
                                />
                            </Field>

                            <div className="sm:col-span-2">
                                <Field label={t.year} icon={CalendarDays}>
                                    <input
                                        {...register(`${name}.${index}.year` as const)}
                                        className={inputClass}
                                        placeholder="2026"
                                    />
                                </Field>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={() =>
                    append({
                        id: crypto.randomUUID(),
                        degree: "",
                        school: "",
                        year: "",
                    })
                }
                className={addButtonClass}
            >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {t.addEducation}
            </button>
        </EditorCard>
    );
}

function SkillsFields({
    lang,
    control,
}: {
    lang: Language;
    control: Control<ResumeFormValues>;
}) {
    const t = translations[lang];

    return (
        <EditorCard>
            <SectionHeading
                icon={Code2}
                title={t.skills}
                description={t.skillsDescription}
            />

            <Field label={t.skills}>
                <Controller
                    control={control}
                    name={`${lang}.skills` as const}
                    render={({ field }) => (
                        <textarea
                            rows={3}
                            value={(field.value ?? []).join(", ")}
                            onChange={(event) =>
                                field.onChange(
                                    event.target.value
                                        .split(",")
                                        .map((item) => item.trim())
                                        .filter(Boolean)
                                )
                            }
                            onBlur={field.onBlur}
                            className={inputClass}
                            placeholder={t.skillPlaceholder}
                        />
                    )}
                />
                <p className="mt-1.5 text-[10px] text-slate-400 sm:mt-2 sm:text-[11px]">
                    {t.skillsHint}
                </p>
            </Field>
        </EditorCard>
    );
}

function LanguageFields({
    lang,
    control,
    register,
}: {
    lang: Language;
    control: Control<ResumeFormValues>;
    register: UseFormRegister<ResumeFormValues>;
}) {
    const t = translations[lang];
    const name = lang === "fr" ? "fr.languages" : "en.languages";
    const { fields, append, remove } = useFieldArray({
        control,
        name,
        keyName: "fieldId",
    });

    return (
        <EditorCard>
            <SectionHeading
                icon={Languages}
                title={t.languages}
                description={t.languagesDescription}
                count={fields.length}
            />

            <div className="space-y-2.5 sm:space-y-3">
                {fields.length === 0 && <EmptyState text={t.empty} />}

                {fields.map((field, index) => (
                    <div
                        key={field.fieldId}
                        className="flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:flex-row sm:items-end sm:gap-3 sm:p-4 dark:border-slate-800 dark:bg-slate-950/50"
                    >
                        <div className="flex-1">
                            <Field label={t.languageName}>
                                <input
                                    {...register(`${name}.${index}.name` as const)}
                                    className={inputClass}
                                    placeholder={t.languageName}
                                />
                            </Field>
                        </div>
                        <div className="flex-1">
                            <Field label={t.languageLevel}>
                                <input
                                    {...register(`${name}.${index}.level` as const)}
                                    className={inputClass}
                                    placeholder={
                                        lang === "fr"
                                            ? "Courant, intermédiaire..."
                                            : "Fluent, intermediate..."
                                    }
                                />
                            </Field>
                        </div>
                        <button
                            type="button"
                            onClick={() => remove(index)}
                            className="flex h-10 w-full shrink-0 items-center justify-center rounded-xl border border-slate-200 text-red-500 transition-colors hover:border-red-200 hover:bg-red-50 sm:h-11 sm:w-11 dark:border-slate-700 dark:hover:border-red-900 dark:hover:bg-red-500/10"
                            aria-label={t.remove}
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                    </div>
                ))}
            </div>

            <button
                type="button"
                onClick={() =>
                    append({
                        name: "",
                        level: "",
                    })
                }
                className={addButtonClass}
            >
                <Plus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {t.addLanguage}
            </button>
        </EditorCard>
    );
}

function InterestsFields({
    lang,
    control,
}: {
    lang: Language;
    control: Control<ResumeFormValues>;
}) {
    const t = translations[lang];

    return (
        <EditorCard>
            <SectionHeading
                icon={Heart}
                title={t.interests}
                description={t.interestsDescription}
            />

            <Field label={t.interests}>
                <Controller
                    control={control}
                    name={`${lang}.interests` as const}
                    render={({ field }) => (
                        <textarea
                            rows={3}
                            value={(field.value ?? []).join(", ")}
                            onChange={(event) =>
                                field.onChange(
                                    event.target.value
                                        .split(",")
                                        .map((item) => item.trim())
                                        .filter(Boolean)
                                )
                            }
                            onBlur={field.onBlur}
                            className={inputClass}
                            placeholder={t.interestPlaceholder}
                        />
                    )}
                />
                <p className="mt-1.5 text-[10px] text-slate-400 sm:mt-2 sm:text-[11px]">
                    {t.interestsHint}
                </p>
            </Field>
        </EditorCard>
    );
}

export default function ResumeForm({
    initialData,
}: {
    initialData: ResumeFormInitialData;
}) {
    const router = useRouter();

    const [activeTab, setActiveTab] = useState<Language>("fr");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isTranslating, setIsTranslating] = useState(false);
    const [status, setStatus] = useState<FeedbackStatus>(null);
    const [aiTone, setAiTone] = useState<ImproveTone>("professional");

    const {
        register,
        control,
        handleSubmit,
        reset,
        setValue,
        getValues,
        watch,
        formState: { isDirty },
    } = useForm<ResumeFormValues>({
        defaultValues: {
            fr: normalizeResume(initialData, "fr"),
            en: normalizeResume(initialData, "en"),
        },
        shouldUnregister: false,
    });

    const t = translations[activeTab];
    const tGlobal = translations.fr;

    const frValues = useWatch({ control, name: "fr" }) as ResumeFormValues["fr"];
    const enValues = useWatch({ control, name: "en" }) as ResumeFormValues["en"];
    const watchedValues = activeTab === "fr" ? frValues : enValues;

    const onSubmit = async (values: ResumeFormValues) => {
        setIsSubmitting(true);
        setStatus(null);
        try {
            await updateResume({
                profileFr: values.fr.profile,
                experienceFr: values.fr.experiences,
                educationFr: values.fr.education,
                skillsFr: values.fr.skills,
                languagesFr: values.fr.languages,
                interestsFr: values.fr.interests,

                profileEn: values.en.profile,
                experienceEn: values.en.experiences,
                educationEn: values.en.education,
                skillsEn: values.en.skills,
                languagesEn: values.en.languages,
                interestsEn: values.en.interests,
            });
            reset(values);
            setStatus("success");
            router.refresh();
        } catch (error) {
            console.error("Resume update error:", error);
            setStatus("error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleTranslate = async () => {
        const confirmMessage =
            "Traduire automatiquement le contenu français vers l'anglais ? Le contenu anglais actuel sera remplacé.";
        if (!window.confirm(confirmMessage)) return;

        setIsTranslating(true);
        setStatus(null);

        try {
            if (isDirty) {
                const values = getValues();
                await updateResume({
                    profileFr: values.fr.profile,
                    experienceFr: values.fr.experiences,
                    educationFr: values.fr.education,
                    skillsFr: values.fr.skills,
                    languagesFr: values.fr.languages,
                    interestsFr: values.fr.interests,

                    profileEn: values.en.profile,
                    experienceEn: values.en.experiences,
                    educationEn: values.en.education,
                    skillsEn: values.en.skills,
                    languagesEn: values.en.languages,
                    interestsEn: values.en.interests,
                });
                reset(values);
            }

            await translateFromFrench();

            setStatus("success");
            router.refresh();
        } catch (error) {
            console.error("Translation error:", error);
            setStatus("error");
        } finally {
            setIsTranslating(false);
        }
    };

    const resetForm = () => {
        reset();
        setStatus(null);
    };

    const changeLanguage = (lang: Language) => {
        setActiveTab(lang);
        setStatus(null);
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 sm:space-y-5 lg:space-y-6"
            noValidate
        >
            <div className="rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm sm:p-2 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div
                        className="flex gap-1"
                        role="tablist"
                        aria-label={t.language}
                    >
                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === "fr"}
                            onClick={() => changeLanguage("fr")}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition-all sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-xs ${activeTab === "fr"
                                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20"
                                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                                }`}
                        >
                            <span>🇫🇷</span>
                            Français
                            {activeTab === "fr" && (
                                <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            )}
                        </button>

                        <button
                            type="button"
                            role="tab"
                            aria-selected={activeTab === "en"}
                            onClick={() => changeLanguage("en")}
                            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold transition-all sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-xs ${activeTab === "en"
                                ? "bg-violet-600 text-white shadow-md shadow-violet-600/20"
                                : "text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                                }`}
                        >
                            <span>🇬🇧</span>
                            English
                            {activeTab === "en" && (
                                <CheckCircle2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            )}
                        </button>
                    </div>

                    <div className="flex items-center gap-2 px-2 py-1 sm:gap-3 sm:px-3">
                        <label className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-500 sm:text-[11px] dark:text-slate-400">
                            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                            {t.aiToneLabel}
                            <select
                                value={aiTone}
                                onChange={(event) =>
                                    setAiTone(event.target.value as ImproveTone)
                                }
                                className="rounded-lg border border-slate-200 bg-white px-1.5 py-1 text-[10px] font-medium text-slate-600 outline-none focus:border-violet-400 sm:text-[11px] dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300"
                            >
                                {IMPROVE_TONES.map((tone) => (
                                    <option key={tone.value} value={tone.value}>
                                        {t[tone.labelKey]}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <span className="hidden items-center gap-1.5 text-[10px] text-slate-400 sm:flex sm:text-xs">
                            <Globe className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            {activeTab === "fr" ? t.version : t.versionEn}
                        </span>
                    </div>
                </div>
            </div>

            <CompletionBar values={watchedValues} label={t.progress} />

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-lg bg-indigo-50 p-1.5 text-indigo-600 sm:p-2 dark:bg-indigo-500/10 dark:text-indigo-400">
                            <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                        </span>
                        <h3 className="text-sm font-bold text-slate-900 sm:text-base dark:text-white">
                            {t.tab}
                        </h3>
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500 sm:mt-2 sm:text-xs dark:text-slate-400">
                        {t.subtitle}
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 sm:px-3 sm:py-2 sm:text-xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                    <FileText className="h-3.5 w-3.5 text-indigo-500 sm:h-4 sm:w-4" />
                    {activeTab.toUpperCase()} · A4
                </div>
            </div>

            <ProfileFields
                lang={activeTab}
                register={register}
                setValue={setValue}
                watch={watch}
                tone={aiTone}
            />

            <ExperienceFields
                key={`experience-${activeTab}`}
                lang={activeTab}
                register={register}
                control={control}
                setValue={setValue}
                watch={watch}
                tone={aiTone}
            />

            <EducationFields
                key={`education-${activeTab}`}
                lang={activeTab}
                register={register}
                control={control}
            />

            <SkillsFields
                key={`skills-${activeTab}`}
                lang={activeTab}
                control={control}
            />

            <LanguageFields
                key={`language-${activeTab}`}
                lang={activeTab}
                control={control}
                register={register}
            />

            <InterestsFields
                key={`interests-${activeTab}`}
                lang={activeTab}
                control={control}
            />

            {status && (
                <div
                    role="status"
                    aria-live="polite"
                    className={`flex items-center gap-2 rounded-xl border p-3 sm:gap-3 sm:p-4 ${status === "success"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-500/10 dark:text-emerald-400"
                        : "border-red-200 bg-red-50 text-red-700 dark:border-red-900/50 dark:bg-red-500/10 dark:text-red-400"
                        }`}
                >
                    {status === "success" ? (
                        <CheckCircle2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    ) : (
                        <AlertCircle className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                    )}
                    <p className="text-[11px] font-medium sm:text-xs">
                        {status === "success" ? tGlobal.saved : tGlobal.error}
                    </p>
                </div>
            )}

            <div className="sticky bottom-2 z-30 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-xl shadow-slate-900/10 backdrop-blur-xl sm:bottom-4 sm:p-4 dark:border-slate-700 dark:bg-slate-900/95">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                    <div className="hidden items-center gap-2 sm:flex">
                        <div
                            className={`h-2 w-2 rounded-full ${isDirty ? "bg-amber-400" : "bg-emerald-500"
                                }`}
                        />
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {isDirty ? tGlobal.unsaved : tGlobal.upToDate}
                        </p>
                    </div>

                    <div className="flex gap-1.5 sm:ml-auto sm:gap-2">
                        <button
                            type="button"
                            onClick={resetForm}
                            disabled={isSubmitting || !isDirty}
                            className={`${secondaryButtonClass} flex-1 px-2 py-2 sm:flex-none`}
                            aria-label={t.reset}
                        >
                            <RotateCcw className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            <span className="hidden sm:inline">{t.reset}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleTranslate}
                            disabled={isTranslating || isSubmitting}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-2 py-2 text-[11px] font-semibold text-violet-700 transition-all hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none sm:gap-2 sm:px-4 sm:py-3 sm:text-xs dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-300 dark:hover:bg-violet-500/20"
                            title="Traduire automatiquement le contenu FR vers EN (DeepL)"
                            aria-label={isTranslating ? t.translating : t.translate}
                        >
                            {isTranslating ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
                            ) : (
                                <Languages className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            )}
                            <span className="hidden sm:inline">
                                {isTranslating ? t.translating : t.translate}
                            </span>
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting || !isDirty}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-[11px] font-semibold text-white shadow-lg shadow-indigo-600/20 transition-all hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 sm:flex-none sm:gap-2 sm:px-5 sm:py-3 sm:text-xs"
                        >
                            {isSubmitting ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
                            ) : (
                                <Save className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            )}
                            <span>{isSubmitting ? t.saving : t.save}</span>
                            {!isSubmitting && (
                                <ChevronRight className="hidden h-3.5 w-3.5 sm:inline" />
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}