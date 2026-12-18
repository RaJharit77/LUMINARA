/**
 * Rendu PDF partagé : génère le buffer PDF d'un `Resume` en appliquant
 * les paramètres de design enregistrés (modèle, couleur d'accent, ordre
 * et masquage des sections). Utilisé par les routes PDF privée et publique.
 */
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import type { Resume } from "@/generated/prisma/client";
import { ResumePDF } from "@/components/pdf/ResumePDF";
import {
    isTemplateId,
    normalizeAccentColor,
    normalizeHiddenSections,
} from "@/types/resume";

export type ResumeLang = "fr" | "en";

/**
 * Normalise la langue demandée (`fr` par défaut) puis rend le document
 * PDF A4 correspondant au CV passé en paramètre.
 */
export async function renderResumePdf(
    resume: Resume,
    lang: unknown
): Promise<Buffer> {
    const safeLang: ResumeLang = lang === "en" ? "en" : "fr";
    const template = isTemplateId(resume.template) ? resume.template : "modern";
    const accentColor = normalizeAccentColor(resume.accentColor);

    const pdfDocument = createElement(ResumePDF, {
        data: resume as unknown as Parameters<typeof ResumePDF>[0]["data"],
        lang: safeLang,
        template,
        accentColor,
        sectionOrder: resume.sectionOrder,
        hiddenSections: normalizeHiddenSections(resume.hiddenSections),
    }) as Parameters<typeof renderToBuffer>[0];

    return renderToBuffer(pdfDocument);
}
