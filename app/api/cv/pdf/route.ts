/**
 * GET /api/cv/pdf?lang=fr|en — génère et renvoie le CV au format PDF A4,
 * dans le modèle et la couleur d'accent enregistrés en base.
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { renderResumePdf } from "@/lib/resume-pdf";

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

        const pdfBuffer = await renderResumePdf(resume, lang);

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
