/**
 * Configuration NextAuth (v5) : authentification GitHub + allow-list
 * (`ALLOWED_GITHUB_EMAIL` / `ALLOWED_GITHUB_USERNAME`) afin de restreindre
 * l'accès au studio à un seul compte.
 */
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";

const ALLOWED_EMAIL = process.env.ALLOWED_GITHUB_EMAIL;
const ALLOWED_USERNAME = process.env.ALLOWED_GITHUB_USERNAME;

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        GitHub({
            clientId: process.env.GITHUB_ID!,
            clientSecret: process.env.GITHUB_SECRET!,
            authorization: {
                params: {
                    scope: "read:user user:email",
                },
            },
        }),
    ],

    callbacks: {
        async signIn({ user, profile }) {
            const githubLogin = (profile as { login?: string })?.login;

            const emailOk =
                user.email?.toLowerCase() === ALLOWED_EMAIL?.toLowerCase();
            const usernameOk =
                githubLogin?.toLowerCase() === ALLOWED_USERNAME?.toLowerCase();

            console.log("[AUTH] Tentative de connexion:", {
                email: user.email,
                username: githubLogin,
                emailMatch: emailOk,
                usernameMatch: usernameOk,
            });

            if (!emailOk || !usernameOk) {
                console.warn("[AUTH] ❌ Accès refusé");
                return false;
            }

            console.log("[AUTH] ✅ Accès autorisé pour", githubLogin);
            return true;
        },

        async session({ session, token }) {
            if (token.sub) {
                session.user.id = token.sub;
            }
            return session;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: {
        strategy: "jwt",
    },
});