/**
 * POST /api/cv/import — import d'un CV existant.
 * Reçoit un fichier (PDF, DOCX ou TXT, max 5 Mo), en extrait le texte
 * (`unpdf` / `mammoth`), le structure via Mistral AI et renvoie un JSON
 * prêt à être appliqué par l'action serveur `applyImportedResume`.
 * Nécessite `MISTRAL_API_KEY`.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { structureResumeText, sanitizeStructuredResume } from "@/lib/ai";

export const maxDuration = 60;

const MAX_FILE_SIZE = 5 * 1024 * 1024;

async function extractPdfText(buffer: ArrayBuffer): Promise<string> {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return Array.isArray(text) ? text.join("\n") : text;
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer: Buffer.from(buffer) });
    return result.value;
}

export async function POST(request: NextRequest) {
    const session = await auth();
    if (!session) {
        return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    let formData: FormData;
    try {
        formData = await request.formData();
    } catch {
        return NextResponse.json(
            { error: "Requête invalide" },
            { status: 400 }
        );
    }

    const file = formData.get("file");
    const lang = formData.get("lang") === "en" ? "en" : "fr";

    if (!(file instanceof File)) {
        return NextResponse.json(
            { error: "Aucun fichier fourni" },
            { status: 400 }
        );
    }

    if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
            { error: "Fichier trop lourd (max 5 Mo)" },
            { status: 413 }
        );
    }

    const fileName = file.name.toLowerCase();
    const buffer = await file.arrayBuffer();

    let text: string;
    try {
        if (fileName.endsWith(".pdf") || file.type === "application/pdf") {
            text = await extractPdfText(buffer);
        } else if (
            fileName.endsWith(".docx") ||
            file.type ===
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        ) {
            text = await extractDocxText(buffer);
        } else if (fileName.endsWith(".txt")) {
            text = new TextDecoder().decode(buffer);
        } else {
            return NextResponse.json(
                { error: "Format non supporté (PDF, DOCX ou TXT)" },
                { status: 415 }
            );
        }
    } catch (error) {
        console.error("Extraction du CV :", error);
        return NextResponse.json(
            { error: "Impossible de lire le fichier" },
            { status: 422 }
        );
    }

    if (!text.trim()) {
        return NextResponse.json(
            {
                error: "Aucun texte trouvé dans ce fichier (PDF scanné ou image ?)",
            },
            { status: 422 }
        );
    }

    try {
        const structured = await structureResumeText(text, lang);
        return NextResponse.json({ data: sanitizeStructuredResume(structured) });
    } catch (error) {
        if (error instanceof Error && error.name === "MissingApiKeyError") {
            return NextResponse.json(
                {
                    error: "L'import par IA nécessite la clé MISTRAL_API_KEY dans les variables d'environnement.",
                },
                { status: 503 }
            );
        }

        console.error("Structuration du CV :", error);
        return NextResponse.json(
            { error: "L'analyse du CV par IA a échoué" },
            { status: 502 }
        );
    }
}
