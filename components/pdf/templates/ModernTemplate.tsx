/**
 * Template « Moderne » : en-tête contrasté sur fond navy, marqueurs d'accent, badges de compétences. Design d'origine du projet, paramétré par la couleur d'accent.
 */
import {
    Page,
    Text,
    View,
    Link,
    Image as PDFImage,
    StyleSheet,
} from "@react-pdf/renderer";
import { formatUrl, truncateText, isValidImageSource, type TemplateProps } from "../resume-content";
import { TemplateFooter } from "../TemplateFooter";

const STYLESHEET_CACHE = new Map<string, ReturnType<typeof StyleSheet.create>>();

function getStyles(accent: string, accentLight: string) {
    const cacheKey = `${accent}-${accentLight}`;
    const cached = STYLESHEET_CACHE.get(cacheKey);
    if (cached) return cached;

    const colors = {
        navy: "#0F172A",
        accent,
        accentLight,
        text: "#1E293B",
        muted: "#64748B",
        light: "#F1F5F9",
        border: "#E2E8F0",
        white: "#FFFFFF",
    };

    const styles = StyleSheet.create({
        page: {
            paddingTop: 32,
            paddingBottom: 48,
            paddingHorizontal: 32,
            fontFamily: "Helvetica",
            fontSize: 9,
            color: colors.text,
            backgroundColor: colors.white,
            lineHeight: 1.45,
        },
        header: {
            backgroundColor: colors.navy,
            borderLeftWidth: 5,
            borderLeftColor: colors.accent,
            borderRadius: 6,
            paddingVertical: 16,
            paddingHorizontal: 16,
            marginBottom: 20,
        },
        headerContent: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
        },
        leftBlock: {
            flexDirection: "row",
            alignItems: "center",
            flex: 1,
            flexShrink: 1,
            minWidth: 0,
            paddingRight: 12,
        },
        photo: {
            width: 64,
            height: 64,
            borderRadius: 32,
            borderWidth: 2,
            borderColor: colors.accentLight,
            marginRight: 12,
            objectFit: "cover",
        },
        identity: {
            flex: 1,
            flexShrink: 1,
            minWidth: 0,
        },
        eyebrow: {
            color: colors.accentLight,
            fontSize: 7,
            fontWeight: "bold",
            letterSpacing: 2,
            marginBottom: 5,
            textTransform: "uppercase",
        },
        name: {
            color: colors.white,
            fontSize: 22,
            lineHeight: 1.15,
            fontWeight: "bold",
            marginBottom: 4,
            flexShrink: 1,
        },
        jobTitle: {
            color: colors.accentLight,
            fontSize: 10,
            fontWeight: "bold",
            lineHeight: 1.35,
            flexShrink: 1,
        },
        contactColumn: {
            width: 168,
            flexShrink: 0,
            paddingTop: 2,
        },
        contactLine: {
            flexDirection: "row",
            marginBottom: 5,
            alignItems: "flex-start",
        },
        contactLabel: {
            width: 44,
            color: "#94A3B8",
            fontSize: 6.5,
            fontWeight: "bold",
            letterSpacing: 0.5,
            paddingTop: 1,
            flexShrink: 0,
        },
        contactValue: {
            flex: 1,
            flexShrink: 1,
            color: "#E2E8F0",
            fontSize: 7.5,
            textDecoration: "none",
            lineHeight: 1.4,
        },
        contactLink: {
            flex: 1,
            flexShrink: 1,
            color: colors.accentLight,
            textDecoration: "none",
            fontSize: 7.5,
            lineHeight: 1.4,
        },
        section: {
            marginBottom: 14,
        },
        sectionHeading: {
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 8,
            flexShrink: 0,
        },
        sectionMarker: {
            width: 3,
            height: 12,
            backgroundColor: colors.accent,
            borderRadius: 2,
            marginRight: 8,
        },
        sectionTitle: {
            color: colors.navy,
            fontSize: 10,
            fontWeight: "bold",
            letterSpacing: 0.8,
            textTransform: "uppercase",
            flexShrink: 1,
        },
        sectionDescription: {
            color: colors.text,
            fontSize: 9,
            lineHeight: 1.6,
            textAlign: "justify",
        },
        entry: {
            marginBottom: 10,
            paddingLeft: 10,
            borderLeftWidth: 1,
            borderLeftColor: colors.border,
        },
        entryHeader: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 3,
            gap: 8,
        },
        entryTitle: {
            flex: 1,
            flexShrink: 1,
            minWidth: 0,
            color: colors.navy,
            fontSize: 9.5,
            fontWeight: "bold",
            lineHeight: 1.35,
        },
        entryPeriod: {
            flexShrink: 0,
            color: colors.accent,
            fontSize: 8,
            fontWeight: "bold",
            textAlign: "right",
            maxWidth: 118,
        },
        entryCompany: {
            color: colors.accent,
            fontSize: 8.5,
            fontWeight: "bold",
            marginBottom: 4,
        },
        bulletList: {
            marginTop: 2,
        },
        bullet: {
            flexDirection: "row",
            marginBottom: 3,
            paddingRight: 3,
        },
        bulletDot: {
            width: 10,
            flexShrink: 0,
            color: colors.accent,
            fontSize: 9,
        },
        bulletText: {
            flex: 1,
            flexShrink: 1,
            color: colors.text,
            fontSize: 8.5,
            lineHeight: 1.45,
        },
        tagsContainer: {
            flexDirection: "row",
            flexWrap: "wrap",
        },
        tag: {
            backgroundColor: colors.light,
            borderRadius: 4,
            borderWidth: 1,
            borderColor: colors.border,
            color: colors.navy,
            paddingVertical: 4,
            paddingHorizontal: 8,
            marginRight: 5,
            marginBottom: 5,
            fontSize: 8,
            fontWeight: "bold",
            maxWidth: 170,
        },
        languageContainer: {
            flexDirection: "row",
            flexWrap: "wrap",
        },
        languageItem: {
            flexDirection: "row",
            alignItems: "center",
            marginRight: 18,
            marginBottom: 5,
        },
        languageDot: {
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: colors.accent,
            marginRight: 6,
            flexShrink: 0,
        },
        languageName: {
            color: colors.navy,
            fontWeight: "bold",
            fontSize: 8.5,
        },
        languageLevel: {
            color: colors.muted,
            fontSize: 8,
        },
        interestsText: {
            color: colors.text,
            fontSize: 8.5,
            lineHeight: 1.6,
        },
    });

    STYLESHEET_CACHE.set(cacheKey, styles);
    return styles;
}

function ContactRows({
    content,
    styles,
}: {
    content: TemplateProps["content"];
    styles: ReturnType<typeof getStyles>;
}) {
    const { profile, t, linkedinUrl, githubUrl, portfolioUrl } = content;
    if (!content.hasContacts) return null;

    return (
        <View style={styles.contactColumn}>
            {profile?.email && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.email}</Text>
                    <Text style={styles.contactValue}>
                        {truncateText(profile.email, 26)}
                    </Text>
                </View>
            )}
            {profile?.phone && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.phone}</Text>
                    <Text style={styles.contactValue}>{profile.phone}</Text>
                </View>
            )}
            {profile?.address && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.address}</Text>
                    <Text style={styles.contactValue}>{profile.address}</Text>
                </View>
            )}
            {profile?.linkedin && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.linkedin}</Text>
                    {linkedinUrl ? (
                        <Link src={linkedinUrl} style={styles.contactLink}>
                            {formatUrl(profile.linkedin)}
                        </Link>
                    ) : (
                        <Text style={styles.contactValue}>
                            {formatUrl(profile.linkedin)}
                        </Text>
                    )}
                </View>
            )}
            {profile?.github && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.github}</Text>
                    {githubUrl ? (
                        <Link src={githubUrl} style={styles.contactLink}>
                            {formatUrl(profile.github)}
                        </Link>
                    ) : (
                        <Text style={styles.contactValue}>
                            {formatUrl(profile.github)}
                        </Text>
                    )}
                </View>
            )}
            {profile?.portfolio && (
                <View style={styles.contactLine}>
                    <Text style={styles.contactLabel}>{t.portfolio}</Text>
                    {portfolioUrl ? (
                        <Link src={portfolioUrl} style={styles.contactLink}>
                            {formatUrl(profile.portfolio)}
                        </Link>
                    ) : (
                        <Text style={styles.contactValue}>
                            {formatUrl(profile.portfolio)}
                        </Text>
                    )}
                </View>
            )}
        </View>
    );
}

export function ModernTemplate({ content, accent, accentLight, order }: TemplateProps) {
    const styles = getStyles(accent, accentLight);
    const { t, profile, experiences, education, skills, languages, interests } =
        content;

    const sections: Record<string, React.ReactNode> = {
        summary: profile?.summary?.trim() ? (
            <View key="summary" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.profile}</Text>
                </View>
                <Text style={styles.sectionDescription}>{profile.summary}</Text>
            </View>
        ) : null,

        experiences: experiences.length > 0 ? (
            <View key="experiences" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.experience}</Text>
                </View>
                {experiences.map((item, index) => (
                    <View
                        key={item.id ?? `exp-${index}`}
                        style={styles.entry}
                        wrap={false}
                    >
                        <View style={styles.entryHeader}>
                            <Text style={styles.entryTitle}>
                                {item.title || ""}
                            </Text>
                            {item.period && (
                                <Text style={styles.entryPeriod}>
                                    {item.period}
                                </Text>
                            )}
                        </View>
                        {item.company && (
                            <Text style={styles.entryCompany}>
                                {item.company}
                            </Text>
                        )}
                        {item.description?.filter((d) => d?.trim()).length ? (
                            <View style={styles.bulletList}>
                                {item.description
                                    .filter((d) => d?.trim())
                                    .map((desc, i) => (
                                        <View
                                            key={`${item.id ?? index}-${i}`}
                                            style={styles.bullet}
                                        >
                                            <Text style={styles.bulletDot}>
                                                {"\u2022"}
                                            </Text>
                                            <Text style={styles.bulletText}>
                                                {desc}
                                            </Text>
                                        </View>
                                    ))}
                            </View>
                        ) : null}
                    </View>
                ))}
            </View>
        ) : null,

        education: education.length > 0 ? (
            <View key="education" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.education}</Text>
                </View>
                {education.map((item, index) => (
                    <View
                        key={item.id ?? `edu-${index}`}
                        style={styles.entry}
                        wrap={false}
                    >
                        <View style={styles.entryHeader}>
                            <Text style={styles.entryTitle}>
                                {item.degree || ""}
                            </Text>
                            {item.year && (
                                <Text style={styles.entryPeriod}>
                                    {item.year}
                                </Text>
                            )}
                        </View>
                        {item.school && (
                            <Text style={styles.entryCompany}>
                                {item.school}
                            </Text>
                        )}
                    </View>
                ))}
            </View>
        ) : null,

        skills: skills.length > 0 ? (
            <View key="skills" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.skills}</Text>
                </View>
                <View style={styles.tagsContainer}>
                    {skills.map((skill, index) => (
                        <Text key={`${skill}-${index}`} style={styles.tag}>
                            {skill}
                        </Text>
                    ))}
                </View>
            </View>
        ) : null,

        languages: languages.length > 0 ? (
            <View key="languages" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.languages}</Text>
                </View>
                <View style={styles.languageContainer}>
                    {languages.map((item, index) => (
                        <View
                            key={item.id ?? `lang-${index}`}
                            style={styles.languageItem}
                            wrap={false}
                        >
                            <View style={styles.languageDot} />
                            <Text style={styles.languageName}>{item.name}</Text>
                            {item.level && (
                                <Text style={styles.languageLevel}>
                                    {" — "}
                                    {item.level}
                                </Text>
                            )}
                        </View>
                    ))}
                </View>
            </View>
        ) : null,

        interests: interests.length > 0 ? (
            <View key="interests" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View style={styles.sectionMarker} />
                    <Text style={styles.sectionTitle}>{t.interests}</Text>
                </View>
                <Text style={styles.interestsText}>
                    {interests.join("  •  ")}
                </Text>
            </View>
        ) : null,
    };

    return (
        <Page style={styles.page} wrap>
            <View style={styles.header} wrap={false}>
                <View style={styles.headerContent}>
                    <View style={styles.leftBlock}>
                        {isValidImageSource(content.photoSrc) && (
                            <PDFImage
                                src={content.photoSrc}
                                style={styles.photo}
                            />
                        )}
                        <View style={styles.identity}>
                            <Text style={styles.eyebrow}>{t.eyebrow}</Text>
                            <Text
                                style={[
                                    styles.name,
                                    { fontSize: content.nameFontSize },
                                ]}
                            >
                                {content.displayName}
                            </Text>
                            {profile?.title && (
                                <Text style={styles.jobTitle}>
                                    {profile.title}
                                </Text>
                            )}
                        </View>
                    </View>
                    <ContactRows content={content} styles={styles} />
                </View>
            </View>

            {order.map((key) => sections[key])}

            <TemplateFooter content={content} accent={accent} />
        </Page>
    );
}

