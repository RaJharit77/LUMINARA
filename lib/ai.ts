/**
 * Intégration Mistral AI (api.mistral.ai) pour deux usages :
 * 1. `structureResumeText` : transforme le texte brut d'un CV importé
 *    (PDF/DOCX/TXT) en données structurées exploitables par le formulaire.
 * 2. `improveResumeText` : réécrit un résumé ou des puces d'expérience
 *    selon un ton choisi (professionnel, concis, impact).
 *
 * Nécessite la variable d'environnement `MISTRAL_API_KEY`.
 */
const MISTRAL_API_URL = "https://api.mistral.ai/v1/chat/completions";
const MISTRAL_MODEL = "mistral-small-latest";

export class MissingApiKeyError extends Error {
    constructor() {
        super("MISTRAL_API_KEY manquante");
        this.name = "MissingApiKeyError";
    }
}

interface ChatOptions {
    system: string;
    user: string;
    json?: boolean;
    maxTokens?: number;
}

async function chatCompletion({
    system,
    user,
    json = false,
    maxTokens = 2000,
}: ChatOptions): Promise<string> {
    const apiKey = process.env.MISTRAL_API_KEY;
    if (!apiKey) throw new MissingApiKeyError();

    const response = await fetch(MISTRAL_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: MISTRAL_MODEL,
            temperature: 0.3,
            max_tokens: maxTokens,
            ...(json ? { response_format: { type: "json_object" } } : {}),
            messages: [
                { role: "system", content: system },
                { role: "user", content: user },
            ],
        }),
    });

    if (!response.ok) {
        const detail = await response.text().catch(() => "");
        throw new Error(
            `Mistral API ${response.status}: ${detail.slice(0, 300)}`
        );
    }

    const payload = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
    };

    return payload.choices?.[0]?.message?.content ?? "";
}

function parseJson<T>(raw: string): T {
    const cleaned = raw
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/```\s*$/, "");

    return JSON.parse(cleaned) as T;
}

/** Ton disponible pour la réécriture par IA. */
export type ImproveTone = "professional" | "concise" | "impact";

const TONE_INSTRUCTIONS: Record<ImproveTone, string> = {
    professional:
        "Ton professionnel et neutre, phrases complètes et fluides.",
    concise:
        "Style très concis : maximise l'information, supprime tout remplissage.",
    impact:
        "Style orienté résultats et impact : verbes d'action forts, chiffres et réalisations mis en avant quand ils existent.",
};

/**
 * Améliore le résumé professionnel ou les puces d'une expérience.
 * Renvoie toujours un tableau de lignes (une par puce / phrase).
 */
export async function improveResumeText({
    kind,
    text,
    lang,
    tone,
}: {
    kind: "summary" | "experience";
    text: string;
    lang: "fr" | "en";
    tone: ImproveTone;
}): Promise<string[]> {
    const languageName = lang === "fr" ? "français" : "anglais";
    const kindName =
        kind === "summary"
            ? "le résumé professionnel (profil) d'un CV"
            : "les puces de description d'une expérience professionnelle d'un CV";

    const raw = await chatCompletion({
        system: `Tu es un expert de la rédaction de CV. Améliore ${kindName} en ${languageName}. ${TONE_INSTRUCTIONS[tone]} Ne jamais inventer d'expérience, de chiffre ou de compétence absents du texte. Réponds uniquement avec un objet JSON de la forme {"lines": ["...", "..."]} où chaque élément est une puce ou une phrase autonome.`,
        user: text,
        maxTokens: 1200,
    });

    const parsed = parseJson<{ lines?: unknown }>(raw);
    const lines = Array.isArray(parsed.lines)
        ? parsed.lines.filter((line): line is string => typeof line === "string")
        : [];

    if (lines.length === 0) throw new Error("Réponse IA invalide");

    return lines.map((line) => line.trim()).filter(Boolean);
}

interface StructuredProfile {
    name?: string;
    title?: string;
    email?: string;
    phone?: string;
    address?: string;
    summary?: string;
    linkedin?: string;
    github?: string;
    portfolio?: string;
}

interface StructuredResume {
    profile?: StructuredProfile;
    experiences?: {
        title?: string;
        company?: string;
        period?: string;
        description?: string[];
    }[];
    education?: {
        degree?: string;
        school?: string;
        year?: string;
    }[];
    skills?: string[];
    languages?: { name?: string; level?: string }[];
    interests?: string[];
}

/**
 * Structure le texte brut d'un CV existant (extrait d'un PDF ou DOCX)
 * en données exploitables par le formulaire.
 */
export async function structureResumeText(
    rawText: string,
    lang: "fr" | "en"
): Promise<StructuredResume> {
    const languageName = lang === "fr" ? "français" : "anglais";

    const raw = await chatCompletion({
        system: `Tu extrais les informations d'un CV depuis du texte brut (issu d'un PDF, l'ordre et la mise en page peuvent être cassés). Réponds uniquement avec un objet JSON valide, en ${languageName}, de la forme :
{"profile":{"name","title","email","phone","address","summary","linkedin","github","portfolio"},"experiences":[{"title","company","period","description":["..."]}],"education":[{"degree","school","year"}],"skills":["..."],"languages":[{"name","level"}],"interests":["..."]}
Règles : chaîne vide "" pour toute information absente ; description en puces courtes ; period tel qu'écrit dans le CV (ex "2021 - 2023") ; summary = le résumé/profil du CV, ou "" s'il n'y en a pas ; ne rien inventer.`,
        user: rawText.slice(0, 12000),
        json: true,
        maxTokens: 3000,
    });

    return parseJson<StructuredResume>(raw);
}

function asString(value: unknown): string {
    return typeof value === "string" ? value.trim() : "";
}

function asStringArray(value: unknown): string[] {
    return Array.isArray(value)
        ? value.filter((item): item is string => typeof item === "string")
        : [];
}

/** Nettoie la sortie du modèle avant de la renvoyer au client. */
export function sanitizeStructuredResume(input: StructuredResume) {
    const profile = input.profile ?? {};

    return {
        profile: {
            name: asString(profile.name),
            title: asString(profile.title),
            email: asString(profile.email),
            phone: asString(profile.phone),
            address: asString(profile.address),
            summary: asString(profile.summary),
            linkedin: asString(profile.linkedin),
            github: asString(profile.github),
            portfolio: asString(profile.portfolio),
        },
        experiences: (input.experiences ?? [])
            .map((exp) => ({
                title: asString(exp.title),
                company: asString(exp.company),
                period: asString(exp.period),
                description: asStringArray(exp.description).filter(Boolean),
            }))
            .filter((exp) => exp.title || exp.company || exp.description.length > 0),
        education: (input.education ?? [])
            .map((edu) => ({
                degree: asString(edu.degree),
                school: asString(edu.school),
                year: asString(edu.year),
            }))
            .filter((edu) => edu.degree || edu.school),
        skills: asStringArray(input.skills).filter(Boolean),
        languages: (input.languages ?? [])
            .map((language) => ({
                name: asString(language.name),
                level: asString(language.level),
            }))
            .filter((language) => language.name),
        interests: asStringArray(input.interests).filter(Boolean),
    };
}
