/**
 * Point d'entrée du document PDF : prépare le contenu partagé, applique
 * l'ordre et le masquage des sections, puis délègue le rendu au template
 * choisi (modern, classic, minimal ou sidebar).
 */
import { Document } from "@react-pdf/renderer";

import {
    normalizeHiddenSections,
    normalizeSectionOrder,
    type ResumeFormInitialData,
    type SectionKey,
    type TemplateId,
} from "@/types/resume";
import {
    buildResumeContent,
    lighten,
    withAlpha,
} from "./resume-content";
import { ModernTemplate } from "./templates/ModernTemplate";
import { ClassicTemplate } from "./templates/ClassicTemplate";
import { MinimalTemplate } from "./templates/MinimalTemplate";
import { SidebarTemplate } from "./templates/SidebarTemplate";

interface ResumePDFProps {
    data: ResumeFormInitialData;
    lang: "fr" | "en";
    template?: TemplateId;
    accentColor?: string;
    sectionOrder?: unknown;
    hiddenSections?: SectionKey[];
}

export function ResumePDF({
    data,
    lang,
    template = "modern",
    accentColor = "#4F46E5",
    sectionOrder,
    hiddenSections = [],
}: ResumePDFProps) {
    const content = buildResumeContent(data, lang);
    const hidden = normalizeHiddenSections(hiddenSections);
    const order = normalizeSectionOrder(sectionOrder).filter(
        (key) => !hidden.includes(key)
    );
    const accent = withAlpha(accentColor, 1);
    const accentLight = lighten(accentColor, 0.45);

    const pageProps = { content, accent, accentLight, order };

    return (
        <Document
            title={`${content.displayName} - CV (${lang.toUpperCase()})`}
            author={content.displayName}
            subject={content.profile?.title || content.t.emptyProfile}
            creator="Luminara"
            language={lang}
        >
            {template === "classic" && <ClassicTemplate {...pageProps} />}
            {template === "minimal" && <MinimalTemplate {...pageProps} />}
            {template === "sidebar" && <SidebarTemplate {...pageProps} />}
            {template !== "classic" &&
                template !== "minimal" &&
                template !== "sidebar" && <ModernTemplate {...pageProps} />}
        </Document>
    );
}

