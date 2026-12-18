"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { translateResumeToEnglish, type TranslatableResume } from "@/lib/translate";
import {
    improveResumeText,
    type ImproveTone,
} from "@/lib/ai";
import {
    isTemplateId,
    normalizeAccentColor,
    normalizeHiddenSections,
    normalizeSectionOrder,
    type ProfileData,
    type ExperienceData,
    type EducationData,
    type LanguageData,
} from "@/types/resume";
import { parseResumeBackup } from "@/lib/backup";
import type { Prisma } from "@/generated/prisma/client";

function asJson(value: unknown): Prisma.InputJsonValue {
    return value as Prisma.InputJsonValue;
}

async function requireSession() {
    const session = await auth();
    if (!session) throw new Error("Non autorisé");
    return session;
}

async function getExistingResume() {
    return prisma.resume.findFirst();
}

/**
 * Enregistre le contenu des deux versions (FR et EN) du CV depuis l'éditeur.
 * Crée la ligne `Resume` si elle n'existe pas encore.
 */
export async function updateResume(data: Record<string, unknown>) {
    await requireSession();

    const existing = await prisma.resume.findFirst();
    if (existing) {
        await prisma.resume.update({ where: { id: existing.id }, data });
    } else {
        await prisma.resume.create({ data });
    }
    revalidatePath("/dashboard");
}

/**
 * Traduit automatiquement la version française vers la version anglaise
 * (DeepL) en préservant identifiants, photo et liens.
 */
export async function translateFromFrench() {
    await requireSession();

    const resume = await prisma.resume.findFirst();
    if (!resume) throw new Error("Aucun CV trouvé");

    const fr = {
        profile: (resume.profileFr ??
            {}) as unknown as TranslatableResume["profile"],
        experiences: ((resume.experienceFr ??
            []) as unknown) as TranslatableResume["experiences"],
        education: ((resume.educationFr ??
            []) as unknown) as TranslatableResume["education"],
        skills: ((resume.skillsFr ??
            []) as unknown) as TranslatableResume["skills"],
        languages: ((resume.languagesFr ??
            []) as unknown) as TranslatableResume["languages"],
        interests: ((resume.interestsFr ??
            []) as unknown) as TranslatableResume["interests"],
    };

    const en = await translateResumeToEnglish(fr);

    // On ne remplace que les champs textuels, on garde les IDs et les photos
    const previousEnProfile = (resume.profileEn ??
        {}) as TranslatableResume["profile"];
    const previousEnExperiences =
        (resume.experienceEn as TranslatableResume["experiences"]) ?? [];
    const previousEnEducation =
        (resume.educationEn as TranslatableResume["education"]) ?? [];
    const previousEnLanguages =
        (resume.languagesEn as TranslatableResume["languages"]) ?? [];

    const enMerged = {
        profile: { ...previousEnProfile, ...en.profile },
        experiences: previousEnExperiences.map((exp, i) => ({
            ...exp,
            description: en.experiences[i]?.description ?? exp.description,
        })),
        education: previousEnEducation.map((edu, i) => ({
            ...edu,
            degree: en.education[i]?.degree ?? edu.degree,
        })),
        skills: en.skills,
        languages: previousEnLanguages.map((l, i) => ({
            ...l,
            name: en.languages[i]?.name ?? l.name,
            level: en.languages[i]?.level ?? l.level,
        })),
        interests: en.interests,
    };

    await prisma.resume.update({
        where: { id: resume.id },
        data: {
            profileEn: asJson(enMerged.profile),
            experienceEn: asJson(enMerged.experiences),
            educationEn: asJson(enMerged.education),
            skillsEn: asJson(enMerged.skills),
            languagesEn: asJson(enMerged.languages),
            interestsEn: asJson(enMerged.interests),
        },
    });

    revalidatePath("/dashboard");
}
/**
 * Génère (ou régénère) le lien de partage public du CV : un UUID stocké
 * sur le `Resume` et exposé via /share/[shareId]. Renvoie le nouvel UUID.
 */
export async function generateShareLink() {
    await requireSession();

    const existing = await getExistingResume();
    const shareId = crypto.randomUUID();

    if (existing) {
        await prisma.resume.update({
            where: { id: existing.id },
            data: { shareId },
        });
    } else {
        await prisma.resume.create({ data: { shareId } });
    }

    revalidatePath("/dashboard");
    return shareId;
}

/**
 * Révoque le lien de partage public : la page /share/[shareId] et le PDF
 * public deviennent immédiatement inaccessibles (404).
 */
export async function revokeShareLink() {
    await requireSession();

    const existing = await getExistingResume();
    if (existing?.shareId) {
        await prisma.resume.update({
            where: { id: existing.id },
            data: { shareId: null },
        });
    }

    revalidatePath("/dashboard");
}

/**
 * Enregistre les paramètres de design choisis dans la galerie de modèles :
 * template, couleur d'accent, ordre des sections et sections masquées.
 * Appliqués aux PDF FR et EN.
 */
export async function updateResumeSettings(input: {
    template: string;
    accentColor: string;
    sectionOrder: string[];
    hiddenSections: string[];
}) {
    await requireSession();

    const template = isTemplateId(input.template) ? input.template : "modern";
    const accentColor = normalizeAccentColor(input.accentColor);
    const sectionOrder = normalizeSectionOrder(input.sectionOrder);
    const hiddenSections = normalizeHiddenSections(input.hiddenSections);

    const existing = await getExistingResume();
    const data = { template, accentColor, sectionOrder, hiddenSections: asJson(hiddenSections) };

    if (existing) {
        await prisma.resume.update({ where: { id: existing.id }, data });
    } else {
        await prisma.resume.create({ data });
    }

    revalidatePath("/dashboard");
}

/**
 * Réécrit un texte du CV via Mistral AI (résumé ou puces d'expérience)
 * selon le ton choisi, et renvoie les lignes produites.
 */
export async function improveWithAI(input: {
    kind: "summary" | "experience";
    text: string[];
    lang: "fr" | "en";
    tone: ImproveTone;
}) {
    await requireSession();

    const text = (input.text ?? []).join("\n").trim();
    if (!text) throw new Error("Aucun texte à améliorer");

    const lines = await improveResumeText({
        kind: input.kind,
        text,
        lang: input.lang === "en" ? "en" : "fr",
        tone: input.tone,
    });

    return { lines };
}

/** Données de CV importées, telles que renvoyées par /api/cv/import. */
export interface ImportedResumeData {
    profile: Partial<ProfileData>;
    experiences: Partial<ExperienceData>[];
    education: Partial<EducationData>[];
    skills: string[];
    languages: Partial<LanguageData>[];
    interests: string[];
}

/**
 * Applique un CV importé (PDF/DOCX structuré par IA) sur la version française.
 * Le contenu actuel est remplacé, mais la photo est conservée.
 */
/**
 * Applique un CV importé (PDF/DOCX structuré par IA) sur la version
 * française. Le contenu actuel est remplacé, mais la photo est conservée.
 */
export async function applyImportedResume(
    imported: ImportedResumeData,
    translateToEnglish = false
) {
    await requireSession();

    const existing = await getExistingResume();

    const previousProfile = (existing?.profileFr ?? {}) as Partial<ProfileData>;

    const profile: ProfileData = {
        name: imported.profile.name ?? "",
        title: imported.profile.title ?? "",
        email: imported.profile.email ?? "",
        phone: imported.profile.phone ?? "",
        address: imported.profile.address ?? "",
        summary: imported.profile.summary ?? "",
        linkedin: imported.profile.linkedin ?? "",
        github: imported.profile.github ?? "",
        portfolio: imported.profile.portfolio ?? "",
        photo: previousProfile.photo,
    };

    const experiences: ExperienceData[] = (imported.experiences ?? []).map(
        (exp) => ({
            id: crypto.randomUUID(),
            title: exp.title ?? "",
            company: exp.company ?? "",
            period: exp.period ?? "",
            description: exp.description ?? [],
        })
    );

    const education: EducationData[] = (imported.education ?? []).map(
        (edu) => ({
            id: crypto.randomUUID(),
            degree: edu.degree ?? "",
            school: edu.school ?? "",
            year: edu.year ?? "",
        })
    );

    const languages: LanguageData[] = (imported.languages ?? []).map(
        (language) => ({
            id: crypto.randomUUID(),
            name: language.name ?? "",
            level: language.level ?? "",
        })
    );

    const data = {
        profileFr: asJson(profile),
        experienceFr: asJson(experiences),
        educationFr: asJson(education),
        skillsFr: asJson(imported.skills ?? []),
        languagesFr: asJson(languages),
        interestsFr: asJson(imported.interests ?? []),
    };

    let resume = existing;
    if (resume) {
        resume = await prisma.resume.update({
            where: { id: resume.id },
            data,
        });
    } else {
        resume = await prisma.resume.create({ data });
    }

    if (translateToEnglish) {
        const fr = {
            profile: (resume.profileFr ??
                {}) as unknown as TranslatableResume["profile"],
            experiences: ((resume.experienceFr ??
                []) as unknown) as TranslatableResume["experiences"],
            education: ((resume.educationFr ??
                []) as unknown) as TranslatableResume["education"],
            skills: ((resume.skillsFr ??
                []) as unknown) as TranslatableResume["skills"],
            languages: ((resume.languagesFr ??
                []) as unknown) as TranslatableResume["languages"],
            interests: ((resume.interestsFr ??
                []) as unknown) as TranslatableResume["interests"],
        };

        const en = await translateResumeToEnglish(fr);

        const previousEnProfile = (resume.profileEn ??
            {}) as TranslatableResume["profile"];

        await prisma.resume.update({
            where: { id: resume.id },
            data: {
                profileEn: asJson({ ...previousEnProfile, ...en.profile }),
                experienceEn: asJson(en.experiences),
                educationEn: asJson(en.education),
                skillsEn: asJson(en.skills),
                languagesEn: asJson(en.languages),
                interestsEn: asJson(en.interests),
            },
        });
    }

    revalidatePath("/dashboard");
}

/**
 * Renvoie l'intégralité des données du CV (FR + EN + design) sous une forme
 * sérialisable, pour la sauvegarde JSON côté client.
 */
/**
 * Renvoie l'intégralité des données du CV (FR + EN + design) sous une forme
 * sérialisable, pour la sauvegarde JSON côté client.
 */
export async function exportResumeBackup() {
    await requireSession();

    const resume = await getExistingResume();
    if (!resume) throw new Error("Aucun CV trouvé");

    return {
        profileFr: resume.profileFr,
        experienceFr: resume.experienceFr,
        educationFr: resume.educationFr,
        skillsFr: resume.skillsFr,
        languagesFr: resume.languagesFr,
        interestsFr: resume.interestsFr,

        profileEn: resume.profileEn,
        experienceEn: resume.experienceEn,
        educationEn: resume.educationEn,
        skillsEn: resume.skillsEn,
        languagesEn: resume.languagesEn,
        interestsEn: resume.interestsEn,

        template: resume.template,
        accentColor: resume.accentColor,
        sectionOrder: normalizeSectionOrder(resume.sectionOrder),
        exportedAt: new Date().toISOString(),
        version: 1 as const,
    };
}

/**
 * Restaure une sauvegarde JSON précédemment exportée.
 * Le contenu actuel (FR, EN et design) est entièrement remplacé.
 */
/**
 * Restaure une sauvegarde JSON précédemment exportée.
 * Le contenu actuel (FR, EN et design) est entièrement remplacé.
 */
export async function restoreResumeBackup(rawBackup: unknown) {
    await requireSession();

    const backup = parseResumeBackup(rawBackup);
    if (!backup) throw new Error("Fichier de sauvegarde invalide");

    const data = {
        profileFr: asJson(backup.profileFr),
        experienceFr: asJson(backup.experienceFr),
        educationFr: asJson(backup.educationFr),
        skillsFr: asJson(backup.skillsFr),
        languagesFr: asJson(backup.languagesFr),
        interestsFr: asJson(backup.interestsFr),

        profileEn: asJson(backup.profileEn),
        experienceEn: asJson(backup.experienceEn),
        educationEn: asJson(backup.educationEn),
        skillsEn: asJson(backup.skillsEn),
        languagesEn: asJson(backup.languagesEn),
        interestsEn: asJson(backup.interestsEn),

        ...(backup.template ? { template: backup.template } : {}),
        ...(backup.accentColor ? { accentColor: backup.accentColor } : {}),
        ...(backup.sectionOrder ? { sectionOrder: backup.sectionOrder } : {}),
    };

    const existing = await getExistingResume();
    if (existing) {
        await prisma.resume.update({ where: { id: existing.id }, data });
    } else {
        await prisma.resume.create({ data });
    }

    revalidatePath("/dashboard");
}
