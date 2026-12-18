import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export const instant = false;

export const metadata: Metadata = {
    title: "Accueil",
    description: "Accédez à votre studio Luminara.",
    robots: { index: false, follow: false },
};

export default async function HomePage() {
    const session = await auth();
    if (session) redirect("/dashboard");
    redirect("/login");
}