/**
 * Préparation du contenu partagé entre les 4 templates PDF : traductions
 * des libellés, filtrage des sections vides, formatage des URL/contacts
 * et utilitaires de couleur (alpha, éclaircissement) dérivés de l'accent.
 */
import type {
    EducationData,
    ExperienceData,
    LanguageData,
    ProfileData,
    ResumeFormInitialData,
    SectionKey,
} from "@/types/resume";

export type Lang = "fr" | "en";

export const TEMPLATE_TRANSLATIONS = {
    fr: {
        eyebrow: "CURRICULUM VITAE",
        profile: "Profil professionnel",
        experience: "Expériences professionnelles",
        education: "Formation académique",
        skills: "Compétences techniques",
        languages: "Langues",
        interests: "Centres d'intérêt",
        email: "EMAIL",
        phone: "TÉLÉPHONE",
        address: "LIEU",
        linkedin: "LINKEDIN",
        github: "GITHUB",
        portfolio: "PORTFOLIO",
        page: "Page",
        of: "sur",
        footer: "Document professionnel",
        emptyProfile: "Profil professionnel",
    },
    en: {
        eyebrow: "CURRICULUM VITAE",
        profile: "Professional Summary",
        experience: "Professional Experience",
        education: "Education",
        skills: "Technical Skills",
        languages: "Languages",
        interests: "Interests",
        email: "EMAIL",
        phone: "PHONE",
        address: "LOCATION",
        linkedin: "LINKEDIN",
        github: "GITHUB",
        portfolio: "PORTFOLIO",
        page: "Page",
        of: "of",
        footer: "Professional Document",
        emptyProfile: "Professional Profile",
    },
} as const;

export interface ResumeContent {
    lang: Lang;
    t: (typeof TEMPLATE_TRANSLATIONS)[Lang];

    profile: ProfileData | null | undefined;
    experiences: ExperienceData[];
    education: EducationData[];
    skills: string[];
    languages: LanguageData[];
    interests: string[];

    displayName: string;
    nameFontSize: number;

    photoSrc?: string;

    linkedinUrl: string | null;
    githubUrl: string | null;
    portfolioUrl: string | null;
    hasContacts: boolean;
}

export function getSafeUrl(value?: string): string | null {
    if (!value?.trim()) return null;
    try {
        const url = new URL(value.trim());
        if (url.protocol !== "https:" && url.protocol !== "http:") return null;
        return url.toString();
    } catch {
        return null;
    }
}

export function formatUrl(value?: string, maxLen = 24): string {
    const formatted = (value ?? "")
        .trim()
        .replace(/^https?:\/\/(www\.)?/i, "")
        .replace(/\/$/, "");

    if (formatted.length > maxLen) {
        return formatted.slice(0, maxLen - 1) + "…";
    }
    return formatted;
}

export function truncateText(value: string | undefined, maxLen: number): string {
    if (!value) return "";
    const trimmed = value.trim();
    if (trimmed.length <= maxLen) return trimmed;

    if (trimmed.includes("@")) {
        const [local, domain] = trimmed.split("@");
        const available = maxLen - domain.length - 2;
        if (available >= 3) {
            return `${local.slice(0, available)}…@${domain}`;
        }
    }

    return trimmed.slice(0, maxLen - 1) + "…";
}

export function getNameFontSize(name: string): number {
    const len = name.length;
    if (len > 40) return 15;
    if (len > 30) return 17;
    if (len > 24) return 19;
    if (len > 18) return 21;
    return 23;
}

export function isValidImageSource(value?: string): value is string {
    if (!value) return false;
    if (value.startsWith("data:image/")) return true;
    return getSafeUrl(value) !== null;
}

function hasMeaningfulExperience(item: {
    title?: string;
    company?: string;
    period?: unknown;
    description?: string[];
}): boolean {
    return Boolean(
        item.title?.trim() ||
            item.company?.trim() ||
            item.period?.toString().trim() ||
            item.description?.some((d) => d?.trim())
    );
}

function hasMeaningfulEducation(item: {
    degree?: string;
    school?: string;
    year?: unknown;
}): boolean {
    return Boolean(
        item.degree?.trim() || item.school?.trim() || item.year?.toString().trim()
    );
}

export function buildResumeContent(
    data: ResumeFormInitialData,
    lang: Lang
): ResumeContent {
    const t = TEMPLATE_TRANSLATIONS[lang];

    const profile = lang === "fr" ? data.profileFr : data.profileEn;
    const experiences =
        (lang === "fr" ? data.experienceFr : data.experienceEn) ?? [];
    const education =
        (lang === "fr" ? data.educationFr : data.educationEn) ?? [];
    const skills = (lang === "fr" ? data.skillsFr : data.skillsEn) ?? [];
    const languages =
        (lang === "fr" ? data.languagesFr : data.languagesEn) ?? [];
    const interests =
        (lang === "fr" ? data.interestsFr : data.interestsEn) ?? [];

    const displayName = profile?.name?.trim() || "Your Name";

    return {
        lang,
        t,
        profile,
        experiences: experiences.filter(hasMeaningfulExperience),
        education: education.filter(hasMeaningfulEducation),
        skills: skills.filter((s) => s?.trim()),
        languages: languages.filter((l) => l.name?.trim() || l.level?.trim()),
        interests: interests.filter((i) => i?.trim()),
        displayName,
        nameFontSize: getNameFontSize(displayName),
        photoSrc: profile?.photo,
        linkedinUrl: getSafeUrl(profile?.linkedin),
        githubUrl: getSafeUrl(profile?.github),
        portfolioUrl: getSafeUrl(profile?.portfolio),
        hasContacts: Boolean(
            profile?.email ||
                profile?.phone ||
                profile?.address ||
                profile?.linkedin ||
                profile?.github ||
                profile?.portfolio
        ),
    };
}

export interface TemplateProps {
    content: ResumeContent;
    accent: string;
    accentLight: string;
    order: SectionKey[];
}

export function withAlpha(hex: string, alpha: number): string {
    const value = hex.replace("#", "");
    const r = parseInt(value.slice(0, 2), 16);
    const g = parseInt(value.slice(2, 4), 16);
    const b = parseInt(value.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function lighten(hex: string, amount: number): string {
    const value = hex.replace("#", "");
    const channels = [0, 2, 4].map((offset) =>
        Math.min(
            255,
            Math.round(
                parseInt(value.slice(offset, offset + 2), 16) +
                    255 * amount
            )
        )
    );
    return `#${channels
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`;
}
