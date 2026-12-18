/**
 * GET /api/cv/pdf?lang=fr|en — génère et renvoie le CV au format PDF A4,
 * dans le modèle et la couleur d'accent enregistrés en base.
 */

import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { ResumePDF } from "@/components/pdf/ResumePDF";
import { prisma } from "@/lib/prisma";
import {
    isTemplateId,
    normalizeAccentColor,
    normalizeHiddenSections,
} from "@/types/resume";

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams;
    const lang = searchParams.get("lang") === "en" ? "en" : "fr";

    try {

        const resume = await prisma.resume.findFirst();

        if (!resume) {
            return NextResponse.json(
                { error: "Aucune donnée de CV trouvée" },
                { status: 404 }
            );
        }

        const template = isTemplateId(resume.template)
            ? resume.template
            : "modern";
        const accentColor = normalizeAccentColor(resume.accentColor);

        const pdfDocument = createElement(ResumePDF, {
            data: resume as unknown as Parameters<typeof ResumePDF>[0]["data"],
            lang,
            template,
            accentColor,
            sectionOrder: resume.sectionOrder,
            hiddenSections: normalizeHiddenSections(resume.hiddenSections),
        }) as Parameters<typeof renderToBuffer>[0];
        const pdfBuffer = await renderToBuffer(pdfDocument);

        return new NextResponse(new Uint8Array(pdfBuffer), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `attachment; filename="CV-${lang}.pdf"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Erreur génération PDF :", error);

        return NextResponse.json(
            { error: "Impossible de générer le PDF" },
            { status: 500 }
        );
    }
}
