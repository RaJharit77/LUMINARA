/**
 * Page /dashboard — protégée par NextAuth (redirection vers /login).
 * Rend le header, le bandeau de bienvenue et le contenu du studio
 * (préviews, design, import, sauvegarde, éditeur) dans un Suspense.
 */
import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardContent } from "@/components/dashboard/DashboardContent";
import { DashboardSkeleton } from "@/components/dashboard/DashboardSkeleton";

export const metadata: Metadata = {
    title: "Tableau de bord",
    description:
        "Gérez votre CV bilingue, modifiez vos informations et exportez vos documents PDF A4.",
    robots: {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false },
    },
};

export default function DashboardPage() {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            <DashboardHeader />
            <Suspense fallback={<DashboardSkeleton />}>
                <DashboardContent />
            </Suspense>
        </div>
    );
}