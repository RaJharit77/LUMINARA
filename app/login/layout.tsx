import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Connexion",
    description:
        "Connectez-vous à Luminara pour gérer et exporter vos CV professionnels bilingues en toute sécurité.",
    robots: {
        index: false,
        follow: false,
        nocache: true,
        googleBot: { index: false, follow: false },
    },
};

export default function LoginLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return children;
}