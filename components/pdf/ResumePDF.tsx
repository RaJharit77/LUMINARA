import { Document } from "@react-pdf/renderer";

import {
    normalizeSectionOrder,
    type ResumeFormInitialData,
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
}

export function ResumePDF({
    data,
    lang,
    template = "modern",
    accentColor = "#4F46E5",
    sectionOrder,
}: ResumePDFProps) {
    const content = buildResumeContent(data, lang);
    const order = normalizeSectionOrder(sectionOrder);
    const accent = withAlpha(accentColor, 1);
    const accentLight = lighten(accentColor, 0.45);

    const pageProps = { content, accent, accentLight, order };

    return (
        <Document
            title={`${content.displayName} - CV (${lang.toUpperCase()})`}
            author={content.displayName}
            subject={content.profile?.title || content.t.emptyProfile}
            creator="Lumina CV"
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

