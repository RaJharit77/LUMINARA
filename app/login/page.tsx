/**
 * Page /login — affiche l'écran de connexion GitHub dans un Suspense
 * (le squelette sert de fallback pendant le chargement côté serveur).
 */
import { LoginContent } from "@/components/login/LoginContent";
import { LoginSkeleton } from "@/components/login/LoginSkeleton";
import { Suspense } from "react";

export default function LoginPage() {
    return (
        <Suspense fallback={<LoginSkeleton />}>
            <LoginContent />
        </Suspense>
    );
}