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
    normalizeSectionOrder,
    type ProfileData,
    type ExperienceData,
    type EducationData,
    type LanguageData,
} from "@/types/resume";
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

export async function translateFromFrench() {
    await requireSession();

    const resume = await prisma.resume.findFirst();
    if (!resume) throw new Error("Aucun CV trouvé");

    const fr = {
        profile: resume.profileFr as any,
        experiences: (resume.experienceFr as any[]) ?? [],
        education: (resume.educationFr as any[]) ?? [],
        skills: (resume.skillsFr as string[]) ?? [],
        languages: (resume.languagesFr as any[]) ?? [],
        interests: (resume.interestsFr as string[]) ?? [],
    };

    const en = await translateResumeToEnglish(fr);

    // On ne remplace que les champs textuels, on garde les IDs et les photos
    const enMerged = {
        profile: { ...(resume.profileEn as any), ...en.profile },
        experiences: (resume.experienceEn as any[])?.map((exp, i) => ({
            ...exp,
            description: en.experiences[i]?.description ?? exp.description,
        })) ?? [],
        education: (resume.educationEn as any[])?.map((edu, i) => ({
            ...edu,
            degree: en.education[i]?.degree ?? edu.degree,
        })) ?? [],
        skills: en.skills,
        languages: (resume.languagesEn as any[])?.map((l, i) => ({
            ...l,
            name: en.languages[i]?.name ?? l.name,
            level: en.languages[i]?.level ?? l.level,
        })) ?? [],
        interests: en.interests,
    };

    await prisma.resume.update({
        where: { id: resume.id },
        data: {
            profileEn: enMerged.profile,
            experienceEn: enMerged.experiences,
            educationEn: enMerged.education,
            skillsEn: enMerged.skills,
            languagesEn: enMerged.languages,
            interestsEn: enMerged.interests,
        },
    });

    revalidatePath("/dashboard");
}
export async function updateResumeSettings(input: {
    template: string;
    accentColor: string;
    sectionOrder: string[];
}) {
    await requireSession();

    const template = isTemplateId(input.template) ? input.template : "modern";
    const accentColor = normalizeAccentColor(input.accentColor);
    const sectionOrder = normalizeSectionOrder(input.sectionOrder);

    const existing = await getExistingResume();
    const data = { template, accentColor, sectionOrder };

    if (existing) {
        await prisma.resume.update({ where: { id: existing.id }, data });
    } else {
        await prisma.resume.create({ data });
    }

    revalidatePath("/dashboard");
}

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
