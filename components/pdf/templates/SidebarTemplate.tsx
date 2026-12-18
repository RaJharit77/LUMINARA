/**
 * Template « Colonne latérale » : bandeau coloré fixe (photo, contacts, compétences, langues, intérêts) et colonne principale (résumé, expériences, formation).
 */
import {
    Page,
    Text,
    View,
    Link,
    Image as PDFImage,
    StyleSheet,
} from "@react-pdf/renderer";
import {
    formatUrl,
    truncateText,
    isValidImageSource,
    type TemplateProps,
} from "../resume-content";

const INK = "#1E293B";
const MUTED = "#5B6472";
const SIDEBAR_WIDTH = 185;

const styles = StyleSheet.create({
    page: {
        paddingTop: 36,
        paddingBottom: 48,
        paddingLeft: SIDEBAR_WIDTH + 28,
        paddingRight: 28,
        fontFamily: "Helvetica",
        fontSize: 9,
        color: INK,
        backgroundColor: "#FFFFFF",
        lineHeight: 1.45,
    },
    sidebar: {
        position: "absolute",
        top: 0,
        left: 0,
        bottom: 0,
        width: SIDEBAR_WIDTH,
        paddingVertical: 36,
        paddingHorizontal: 22,
    },
    photo: {
        width: 96,
        height: 96,
        borderRadius: 48,
        borderWidth: 3,
        borderColor: "#FFFFFF",
        alignSelf: "center",
        marginBottom: 18,
        objectFit: "cover",
    },
    sidebarSection: {
        marginBottom: 18,
    },
    sidebarSectionTitle: {
        color: "#FFFFFF",
        fontSize: 8,
        fontWeight: "bold",
        letterSpacing: 1.8,
        textTransform: "uppercase",
        marginBottom: 8,
        paddingBottom: 4,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255, 255, 255, 0.35)",
    },
    contactItem: {
        color: "rgba(255, 255, 255, 0.92)",
        fontSize: 7.5,
        marginBottom: 5,
        lineHeight: 1.4,
        textDecoration: "none",
    },
    contactLink: {
        color: "#FFFFFF",
        fontSize: 7.5,
        marginBottom: 5,
        textDecoration: "none",
    },
    sidebarSkill: {
        color: "rgba(255, 255, 255, 0.95)",
        fontSize: 8,
        marginBottom: 4,
        lineHeight: 1.4,
    },
    sidebarLanguage: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 5,
    },
    sidebarLanguageName: {
        color: "rgba(255, 255, 255, 0.95)",
        fontSize: 8,
        fontWeight: "bold",
    },
    sidebarLanguageLevel: {
        color: "rgba(255, 255, 255, 0.75)",
        fontSize: 7.5,
    },
    sidebarInterests: {
        color: "rgba(255, 255, 255, 0.95)",
        fontSize: 8,
        lineHeight: 1.7,
    },
    mainHeader: {
        marginBottom: 18,
    },
    name: {
        color: INK,
        fontSize: 21,
        fontWeight: "bold",
        lineHeight: 1.15,
    },
    jobTitle: {
        color: MUTED,
        fontSize: 10,
        fontWeight: "bold",
        marginTop: 4,
    },
    section: {
        marginBottom: 14,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 8,
    },
    sectionMarker: {
        width: 3,
        height: 11,
        marginRight: 8,
    },
    sectionTitle: {
        color: INK,
        fontSize: 10,
        fontWeight: "bold",
        letterSpacing: 0.8,
        textTransform: "uppercase",
        flexShrink: 1,
    },
    sectionDescription: {
        fontSize: 9,
        lineHeight: 1.6,
        color: "#2A2E37",
    },
    entry: {
        marginBottom: 10,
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
        fontSize: 9.5,
        fontWeight: "bold",
        color: INK,
    },
    entryPeriod: {
        flexShrink: 0,
        fontSize: 8,
        color: MUTED,
        textAlign: "right",
        maxWidth: 108,
    },
    entryCompany: {
        fontSize: 8.5,
        fontWeight: "bold",
        marginBottom: 4,
    },
    bullet: {
        flexDirection: "row",
        marginBottom: 3,
        paddingRight: 3,
    },
    bulletDot: {
        width: 10,
        flexShrink: 0,
        color: MUTED,
        fontSize: 9,
    },
    bulletText: {
        flex: 1,
        flexShrink: 1,
        fontSize: 8.5,
        lineHeight: 1.45,
        color: "#2A2E37",
    },
});

export function SidebarTemplate({ content, accent, order }: TemplateProps) {
    const { t, profile, experiences, education, skills, languages, interests } =
        content;

    const sidebarKeys = order.filter((key) =>
        ["skills", "languages", "interests"].includes(key)
    );
    const mainKeys = order.filter((key) =>
        ["summary", "experiences", "education"].includes(key)
    );


    const sidebarSections: Record<string, React.ReactNode> = {
        skills: skills.length > 0 ? (
            <View key="skills" style={styles.sidebarSection}>
                <Text style={styles.sidebarSectionTitle}>{t.skills}</Text>
                {skills.map((skill, index) => (
                    <Text key={`${skill}-${index}`} style={styles.sidebarSkill}>
                        {skill}
                    </Text>
                ))}
            </View>
        ) : null,

        languages: languages.length > 0 ? (
            <View key="languages" style={styles.sidebarSection}>
                <Text style={styles.sidebarSectionTitle}>{t.languages}</Text>
                {languages.map((item, index) => (
                    <View
                        key={item.id ?? `lang-${index}`}
                        style={styles.sidebarLanguage}
                        wrap={false}
                    >
                        <Text style={styles.sidebarLanguageName}>
                            {item.name}
                        </Text>
                        {item.level && (
                            <Text style={styles.sidebarLanguageLevel}>
                                {truncateText(item.level, 14)}
                            </Text>
                        )}
                    </View>
                ))}
            </View>
        ) : null,

        interests: interests.length > 0 ? (
            <View key="interests" style={styles.sidebarSection}>
                <Text style={styles.sidebarSectionTitle}>{t.interests}</Text>
                <Text style={styles.sidebarInterests}>
                    {interests.join("  ·  ")}
                </Text>
            </View>
        ) : null,
    };

    const mainSections: Record<string, React.ReactNode> = {
        summary: profile?.summary?.trim() ? (
            <View key="summary" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View
                        style={[
                            styles.sectionMarker,
                            { backgroundColor: accent },
                        ]}
                    />
                    <Text style={styles.sectionTitle}>{t.profile}</Text>
                </View>
                <Text style={styles.sectionDescription}>{profile.summary}</Text>
            </View>
        ) : null,

        experiences: experiences.length > 0 ? (
            <View key="experiences" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <View
                        style={[
                            styles.sectionMarker,
                            { backgroundColor: accent },
                        ]}
                    />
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
                            <Text
                                style={[
                                    styles.entryCompany,
                                    { color: accent },
                                ]}
                            >
                                {item.company}
                            </Text>
                        )}
                        {item.description?.filter((d) => d?.trim()).length ? (
                            <View>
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
                    <View
                        style={[
                            styles.sectionMarker,
                            { backgroundColor: accent },
                        ]}
                    />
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
                            <Text
                                style={[
                                    styles.entryCompany,
                                    { color: accent },
                                ]}
                            >
                                {item.school}
                            </Text>
                        )}
                    </View>
                ))}
            </View>
        ) : null,
    };

    const contactRows: React.ReactNode[] = [];
    if (profile?.email) {
        contactRows.push(
            <Text key="email" style={styles.contactItem}>
                {truncateText(profile.email, 24)}
            </Text>
        );
    }
    if (profile?.phone) {
        contactRows.push(
            <Text key="phone" style={styles.contactItem}>
                {profile.phone}
            </Text>
        );
    }
    if (profile?.address) {
        contactRows.push(
            <Text key="address" style={styles.contactItem}>
                {profile.address}
            </Text>
        );
    }
    if (profile?.linkedin) {
        contactRows.push(
            <Link
                key="linkedin"
                src={content.linkedinUrl ?? "#"}
                style={styles.contactLink}
            >
                {formatUrl(profile.linkedin, 24)}
            </Link>
        );
    }
    if (profile?.github) {
        contactRows.push(
            <Link
                key="github"
                src={content.githubUrl ?? "#"}
                style={styles.contactLink}
            >
                {formatUrl(profile.github, 24)}
            </Link>
        );
    }
    if (profile?.portfolio) {
        contactRows.push(
            <Link
                key="portfolio"
                src={content.portfolioUrl ?? "#"}
                style={styles.contactLink}
            >
                {formatUrl(profile.portfolio, 24)}
            </Link>
        );
    }

    return (
        <Page style={styles.page} wrap>
            <View
                style={[styles.sidebar, { backgroundColor: accent }]}
                fixed
            >
                {isValidImageSource(content.photoSrc) && (
                    <PDFImage src={content.photoSrc} style={styles.photo} />
                )}

                {content.hasContacts && (
                    <View style={styles.sidebarSection}>
                        <Text style={styles.sidebarSectionTitle}>
                            CONTACT
                        </Text>
                        {contactRows}
                    </View>
                )}

                {sidebarKeys.map((key) => sidebarSections[key])}
            </View>

            <View style={styles.mainHeader} wrap={false}>
                <Text
                    style={[styles.name, { fontSize: content.nameFontSize - 2 }]}
                >
                    {content.displayName}
                </Text>
                {profile?.title && (
                    <Text style={styles.jobTitle}>{profile.title}</Text>
                )}
            </View>

            {mainKeys.map((key) => mainSections[key])}
        </Page>
    );
}

