/**
 * Contenu du tableau de bord (Server Component) : charge le `Resume`
 * en base (le crée s'il n'existe pas), puis rend, dans l'ordre :
 * préviews FR/EN, paramètres de design, import IA, sauvegarde JSON
 * et éditeur de contenu.
 */
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { WelcomeBanner } from "@/components/dashboard/WelcomeBanner";
import { ResumePreviewCard } from "@/components/dashboard/ResumePreviewCard";
import { DesignSettings } from "@/components/dashboard/DesignSettings";
import { ImportResumeCard } from "@/components/dashboard/ImportResumeCard";
import { BackupCard } from "@/components/dashboard/BackupCard";
import { ShareLinkCard } from "@/components/dashboard/ShareLinkCard";
import ResumeForm from "@/components/pdf/ResumePDFForm";
import {
    isTemplateId,
    normalizeAccentColor,
    normalizeHiddenSections,
    normalizeSectionOrder,
} from "@/types/resume";

export async function DashboardContent() {
    await connection();
    const session = await auth();
    if (!session?.user) redirect("/login");

    let resume = await prisma.resume.findFirst();
    if (!resume) resume = await prisma.resume.create({ data: {} });

    const template = isTemplateId(resume.template) ? resume.template : "modern";
    const accentColor = normalizeAccentColor(resume.accentColor);
    const sectionOrder = normalizeSectionOrder(resume.sectionOrder);
    const hiddenSections = normalizeHiddenSections(resume.hiddenSections);

    const userName =
        session.user.name?.trim().split(/\s+/)[0] || "Utilisateur";

    return (
        <main className="mx-auto w-full max-w-7xl space-y-4 px-3 py-5 sm:space-y-6 sm:px-6 sm:py-6 lg:space-y-8 lg:px-8 lg:py-8">
            <WelcomeBanner userName={userName} />

            <section className="grid gap-3 sm:gap-4 md:grid-cols-2 lg:gap-5">
                <ResumePreviewCard lang="fr" />
                <ResumePreviewCard lang="en" />
            </section>

            <section className="space-y-3 sm:space-y-4 lg:space-y-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-base font-bold text-slate-900 sm:text-lg lg:text-xl dark:text-white">
                        Design du CV
                    </h2>
                    <p className="text-[11px] text-slate-500 sm:text-xs lg:text-sm dark:text-slate-400">
                        Choisissez un modèle avant de rédiger, ou changez-le à tout moment.
                    </p>
                </div>
                <DesignSettings
                    key={`${template}-${accentColor}-${sectionOrder.join(",")}-${hiddenSections.join(",")}`}
                    template={template}
                    accentColor={accentColor}
                    sectionOrder={sectionOrder}
                    hiddenSections={hiddenSections}
                />
            </section>

            <ImportResumeCard />

            <ShareLinkCard shareId={resume.shareId} />

            <BackupCard />

            <section className="space-y-3 sm:space-y-4 lg:space-y-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <h2 className="text-base font-bold text-slate-900 sm:text-lg lg:text-xl dark:text-white">
                        Éditeur de contenu
                    </h2>
                    <p className="text-[11px] text-slate-500 sm:text-xs lg:text-sm dark:text-slate-400">
                        Modifiez les informations de vos deux CV.
                    </p>
                </div>
                <ResumeForm
                    initialData={
                        resume as unknown as Parameters<typeof ResumeForm>[0]["initialData"]
                    }
                />
            </section>
        </main>
    );
}