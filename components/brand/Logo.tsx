import { useId } from "react";

/**
 * Logo officiel de Luminara : un parchemin surmonté d'une étincelle,
 * forgé dans un dégradé indigo → violet. Utilisé dans l'en-tête,
 * la page de connexion et le favicon (via app/icon.svg).
 */
export function Logo({
    className = "h-8 w-8",
    title = "Luminara",
}: {
    className?: string;
    title?: string;
}) {
    const gradientId = useId();

    return (
        <svg
            viewBox="0 0 64 64"
            role="img"
            aria-label={title}
            className={className}
        >
            <title>{title}</title>
            <defs>
                <linearGradient
                    id={gradientId}
                    x1="0"
                    y1="0"
                    x2="64"
                    y2="64"
                    gradientUnits="userSpaceOnUse"
                >
                    <stop offset="0" stopColor="#6366F1" />
                    <stop offset="0.55" stopColor="#7C3AED" />
                    <stop offset="1" stopColor="#A855F7" />
                </linearGradient>
            </defs>

            <rect width="64" height="64" rx="16" fill={`url(#${gradientId})`} />

            <rect
                x="14"
                y="22"
                width="30"
                height="4.5"
                rx="2.25"
                fill="#FFFFFF"
                opacity="0.95"
            />
            <rect
                x="14"
                y="31.5"
                width="24"
                height="4.5"
                rx="2.25"
                fill="#FFFFFF"
                opacity="0.8"
            />
            <rect
                x="14"
                y="41"
                width="27"
                height="4.5"
                rx="2.25"
                fill="#FFFFFF"
                opacity="0.65"
            />

            <path
                d="M45 6 Q46.6 15.4 56 17 Q46.6 18.6 45 28 Q43.4 18.6 34 17 Q43.4 15.4 45 6 Z"
                fill="#FCD34D"
            />
            <path
                d="M55 26 Q55.8 30.4 60 31.2 Q55.8 32 55 36.4 Q54.2 32 50 31.2 Q54.2 30.4 55 26 Z"
                fill="#FFFFFF"
                opacity="0.9"
            />
        </svg>
    );
}
