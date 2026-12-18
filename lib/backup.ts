/**
 * Sauvegarde et restauration du CV au format JSON.
 * `parseResumeBackup` valide un fichier inconnu avant toute écriture en base :
 * seuls des champs connus et typés sont conservés (défense en profondeur).
 */
import {
    isTemplateId,
    normalizeAccentColor,
    normalizeSectionOrder,
    type ProfileData,
    type SectionKey,
    type TemplateId,
} from "@/types/resume";

/** Expérience telle que stockée dans une sauvegarde. */
interface BackupExperience {
    id?: string;
    title?: string;
    company?: string;
    period?: string;
    description?: string[];
}

/** Formation telle que stockée dans une sauvegarde. */
interface BackupEducation {
    id?: string;
    degree?: string;
    school?: string;
    year?: string;
}

/** Langue telle que stockée dans une sauvegarde. */
interface BackupLanguage {
    id?: string;
    name?: string;
    level?: string;
}

/**
 * Structure d'une sauvegarde JSON : les deux versions linguistiques du CV
 * plus les paramètres de design. Compatible avec un `Resume` Prisma aplati.
 */
export interface ResumeBackup {
    profileFr?: Partial<ProfileData>;
    experienceFr?: BackupExperience[];
    educationFr?: BackupEducation[];
    skillsFr?: string[];
    languagesFr?: BackupLanguage[];
    interestsFr?: string[];

    profileEn?: Partial<ProfileData>;
    experienceEn?: BackupExperience[];
    educationEn?: BackupEducation[];
    skillsEn?: string[];
    languagesEn?: BackupLanguage[];
    interestsEn?: string[];

    template?: TemplateId;
    accentColor?: string;
    sectionOrder?: SectionKey[];
    exportedAt?: string;
    version: 1;
}

function asRecord(value: unknown): Record<string, unknown> | null {
    return typeof value === "object" && value !== null && !Array.isArray(value)
        ? (value as Record<string, unknown>)
        : null;
}

function asString(value: unknown): string {
    return typeof value === "string" ? value : "";
}

function asStringArray(value: unknown): string[] {
    return Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : [];
}

function parseProfile(value: unknown): Partial<ProfileData> {
    const record = asRecord(value);
    if (!record) return {};

    return {
        name: asString(record.name),
        title: asString(record.title),
        email: asString(record.email),
        phone: asString(record.phone),
        address: asString(record.address),
        summary: asString(record.summary),
        linkedin: asString(record.linkedin),
        github: asString(record.github),
        portfolio: asString(record.portfolio),
        ...(typeof record.photo === "string" ? { photo: record.photo } : {}),
    };
}

function parseExperiences(value: unknown): BackupExperience[] {
    if (!Array.isArray(value)) return [];

    const items: BackupExperience[] = [];

    for (const item of value) {
        const record = asRecord(item);
        if (!record) continue;

        items.push({
            title: asString(record.title),
            company: asString(record.company),
            period: asString(record.period),
            description: asStringArray(record.description),
            ...(typeof record.id === "string" ? { id: record.id } : {}),
        });
    }

    return items;
}

function parseEducation(value: unknown): BackupEducation[] {
    if (!Array.isArray(value)) return [];

    const items: BackupEducation[] = [];

    for (const item of value) {
        const record = asRecord(item);
        if (!record) continue;

        items.push({
            degree: asString(record.degree),
            school: asString(record.school),
            year: asString(record.year),
            ...(typeof record.id === "string" ? { id: record.id } : {}),
        });
    }

    return items;
}

function parseLanguages(value: unknown): BackupLanguage[] {
    if (!Array.isArray(value)) return [];

    const items: BackupLanguage[] = [];

    for (const item of value) {
        const record = asRecord(item);
        if (!record) continue;

        items.push({
            name: asString(record.name),
            level: asString(record.level),
            ...(typeof record.id === "string" ? { id: record.id } : {}),
        });
    }

    return items;
}

/**
 * Valide et normalise une sauvegarde JSON inconnue (fichier importé).
 * Renvoie `null` si la structure ne ressemble pas à une sauvegarde Luminara.
 */
export function parseResumeBackup(value: unknown): ResumeBackup | null {
    const record = asRecord(value);
    if (!record) return null;

    const hasResumeData =
        asRecord(record.profileFr) ||
        asRecord(record.profileEn) ||
        Array.isArray(record.experienceFr) ||
        Array.isArray(record.experienceEn);

    if (!hasResumeData) return null;

    const template = isTemplateId(record.template) ? record.template : undefined;

    return {
        version: 1,
        exportedAt:
            typeof record.exportedAt === "string" ? record.exportedAt : undefined,
        template,
        accentColor:
            typeof record.accentColor === "string"
                ? normalizeAccentColor(record.accentColor)
                : undefined,
        sectionOrder: record.sectionOrder
            ? normalizeSectionOrder(record.sectionOrder)
            : undefined,

        profileFr: parseProfile(record.profileFr),
        experienceFr: parseExperiences(record.experienceFr),
        educationFr: parseEducation(record.educationFr),
        skillsFr: asStringArray(record.skillsFr),
        languagesFr: parseLanguages(record.languagesFr),
        interestsFr: asStringArray(record.interestsFr),

        profileEn: parseProfile(record.profileEn),
        experienceEn: parseExperiences(record.experienceEn),
        educationEn: parseEducation(record.educationEn),
        skillsEn: asStringArray(record.skillsEn),
        languagesEn: parseLanguages(record.languagesEn),
        interestsEn: asStringArray(record.interestsEn),
    };
}
