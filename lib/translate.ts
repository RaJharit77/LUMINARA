/**
 * Traduction du CV français vers l'anglais via l'API DeepL.
 * Seuls les champs textuels sont traduits : les identifiants, la photo
 * et les compétences techniques restent inchangés.
 *
 * Nécessite la variable d'environnement `DEEPL_API_KEY`.
 */
import * as deepl from "deepl-node";

const deeplClient = new deepl.DeepLClient(process.env.DEEPL_API_KEY!);

export interface TranslatableResume {
    profile: {
        summary?: string;
        title?: string;
    };
    experiences: { description?: string[] }[];
    education: { degree?: string }[];
    skills: string[];
    languages: { name?: string; level?: string }[];
    interests: string[];
}

export async function translateResumeToEnglish(
    fr: TranslatableResume
): Promise<TranslatableResume> {
    const translateText = async (text?: string): Promise<string> => {
        if (!text?.trim()) return text ?? "";
        const result = await deeplClient.translateText(text, "fr", "en-US");
        return result.text;
    };

    const translateArray = async (arr: string[]): Promise<string[]> =>
        Promise.all(arr.map((item) => translateText(item)));

    return {
        profile: {
            title: await translateText(fr.profile.title),
            summary: await translateText(fr.profile.summary),
        },
        experiences: await Promise.all(
            fr.experiences.map(async (exp) => ({
                description: await translateArray(exp.description ?? []),
            }))
        ),
        education: await Promise.all(
            fr.education.map(async (edu) => ({
                degree: await translateText(edu.degree),
            }))
        ),
        skills: fr.skills, // les compétences techniques restent identiques
        languages: await Promise.all(
            fr.languages.map(async (l) => ({
                name: await translateText(l.name),
                level: await translateText(l.level),
            }))
        ),
        interests: await translateArray(fr.interests),
    };
}