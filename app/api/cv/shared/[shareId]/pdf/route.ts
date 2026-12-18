/**
 * GET /api/cv/shared/[shareId]/pdf?lang=fr|en[&download=1] — endpoint
 * public (aucune authentification) : sert le PDF du CV associé à un lien
 * de partage. `download=1` force le téléchargement, sinon le PDF est
 * affiché en ligne (inline) pour la prévisualisation.
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { renderResumePdf } from "@/lib/resume-pdf";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ shareId: string }> }
) {
    const { shareId } = await params;
    const searchParams = request.nextUrl.searchParams;
    const lang = searchParams.get("lang") === "en" ? "en" : "fr";
    const download = searchParams.get("download") === "1";

    try {
        const resume = await prisma.resume.findUnique({
            where: { shareId },
        });

        if (!resume) {
            return NextResponse.json(
                { error: "Lien de partage introuvable" },
                { status: 404 }
            );
        }

        const pdfBuffer = await renderResumePdf(resume, lang);

        return new NextResponse(new Uint8Array(pdfBuffer), {
            headers: {
                "Content-Type": "application/pdf",
                "Content-Disposition": `${download ? "attachment" : "inline"}; filename="CV-${lang}.pdf"`,
                "Cache-Control": "no-store",
            },
        });
    } catch (error) {
        console.error("Erreur génération PDF public :", error);

        return NextResponse.json(
            { error: "Impossible de générer le PDF" },
            { status: 500 }
        );
    }
}
