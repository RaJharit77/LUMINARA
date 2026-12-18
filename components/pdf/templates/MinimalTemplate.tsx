/**
 * Template « Minimal » : beaucoup de blanc, titres micro en letter-spacing, filets discrets. Très lisible et sobre.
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
import { TemplateFooter } from "../TemplateFooter";

const INK = "#16181D";
const MUTED = "#6B7280";
const HAIRLINE = "#D9DCE1";

const styles = StyleSheet.create({
    page: {
        paddingTop: 48,
        paddingBottom: 52,
        paddingHorizontal: 48,
        fontFamily: "Helvetica",
        fontSize: 9,
        color: INK,
        backgroundColor: "#FFFFFF",
        lineHeight: 1.55,
    },
    header: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        paddingBottom: 16,
        marginBottom: 24,
        borderBottomWidth: 1,
        borderBottomColor: HAIRLINE,
    },
    identity: {
        flex: 1,
        flexShrink: 1,
        minWidth: 0,
        paddingRight: 16,
        flexDirection: "row",
        alignItems: "center",
    },
    photo: {
        width: 58,
        height: 58,
        borderRadius: 29,
        marginRight: 14,
        objectFit: "cover",
    },
    identityText: {
        flex: 1,
        flexShrink: 1,
        minWidth: 0,
    },
    name: {
        fontSize: 21,
        fontWeight: "bold",
        color: INK,
        letterSpacing: 0.5,
        lineHeight: 1.15,
    },
    jobTitle: {
        fontSize: 9.5,
        color: MUTED,
        marginTop: 5,
        letterSpacing: 0.8,
        textTransform: "uppercase",
    },
    contacts: {
        flexShrink: 0,
        alignItems: "flex-end",
        paddingTop: 2,
    },
    contactItem: {
        fontSize: 7.5,
        color: MUTED,
        marginBottom: 3.5,
        textDecoration: "none",
        textAlign: "right",
    },
    contactLink: {
        fontSize: 7.5,
        color: INK,
        textDecoration: "none",
        textAlign: "right",
    },
    section: {
        marginBottom: 18,
    },
    sectionHeading: {
        flexDirection: "row",
        alignItems: "baseline",
        justifyContent: "space-between",
        marginBottom: 10,
        paddingBottom: 5,
        borderBottomWidth: 0.7,
        borderBottomColor: HAIRLINE,
    },
    sectionTitle: {
        fontSize: 8,
        fontWeight: "bold",
        color: INK,
        letterSpacing: 2.4,
        textTransform: "uppercase",
    },
    sectionRule: {
        width: 22,
        height: 2,
    },
    sectionDescription: {
        fontSize: 9,
        lineHeight: 1.65,
        color: "#2A2E37",
    },
    entry: {
        marginBottom: 12,
    },
    entryHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 10,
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
        maxWidth: 110,
    },
    entryCompany: {
        fontSize: 8.5,
        color: MUTED,
        marginTop: 2,
        marginBottom: 4,
    },
    bullet: {
        flexDirection: "row",
        marginBottom: 3,
        paddingRight: 4,
    },
    bulletDot: {
        width: 11,
        flexShrink: 0,
        color: MUTED,
        fontSize: 9,
    },
    bulletText: {
        flex: 1,
        flexShrink: 1,
        fontSize: 8.5,
        lineHeight: 1.55,
        color: "#2A2E37",
    },
    skillsText: {
        fontSize: 8.5,
        lineHeight: 1.8,
        color: "#2A2E37",
    },
    languageContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
    },
    languageItem: {
        flexDirection: "row",
        alignItems: "center",
        marginRight: 22,
        marginBottom: 5,
    },
    languageName: {
        fontWeight: "bold",
        fontSize: 8.5,
        color: INK,
    },
    languageLevel: {
        fontSize: 8,
        color: MUTED,
    },
    interestsText: {
        fontSize: 8.5,
        lineHeight: 1.7,
        color: "#2A2E37",
    },
});

export function MinimalTemplate({ content, accent, order }: TemplateProps) {
    const { t, profile, experiences, education, skills, languages, interests } =
        content;

    const contactRows: React.ReactNode[] = [];
    if (profile?.email) {
        contactRows.push(
            <Text key="email" style={styles.contactItem}>
                {truncateText(profile.email, 30)}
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
                {formatUrl(profile.linkedin, 28)}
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
                {formatUrl(profile.github, 28)}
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
                {formatUrl(profile.portfolio, 28)}
            </Link>
        );
    }

    const sections: Record<string, React.ReactNode> = {
        summary: profile?.summary?.trim() ? (
            <View key="summary" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <Text style={styles.sectionTitle}>{t.profile}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
                </View>
                <Text style={styles.sectionDescription}>{profile.summary}</Text>
            </View>
        ) : null,

        experiences: experiences.length > 0 ? (
            <View key="experiences" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <Text style={styles.sectionTitle}>{t.experience}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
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
                    <Text style={styles.sectionTitle}>{t.education}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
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
                    <Text style={styles.sectionTitle}>{t.skills}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
                </View>
                <Text style={styles.skillsText}>
                    {skills.join("   ·   ")}
                </Text>
            </View>
        ) : null,

        languages: languages.length > 0 ? (
            <View key="languages" style={styles.section}>
                <View style={styles.sectionHeading}>
                    <Text style={styles.sectionTitle}>{t.languages}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
                </View>
                <View style={styles.languageContainer}>
                    {languages.map((item, index) => (
                        <View
                            key={item.id ?? `lang-${index}`}
                            style={styles.languageItem}
                            wrap={false}
                        >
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
                    <Text style={styles.sectionTitle}>{t.interests}</Text>
                    <View
                        style={[styles.sectionRule, { backgroundColor: accent }]}
                    />
                </View>
                <Text style={styles.interestsText}>
                    {interests.join("   ·   ")}
                </Text>
            </View>
        ) : null,
    };

    return (
        <Page style={styles.page} wrap>
            <View style={styles.header} wrap={false}>
                <View style={styles.identity}>
                    {isValidImageSource(content.photoSrc) && (
                        <PDFImage
                            src={content.photoSrc}
                            style={styles.photo}
                        />
                    )}
                    <View style={styles.identityText}>
                        <Text
                            style={[
                                styles.name,
                                { fontSize: content.nameFontSize - 2 },
                            ]}
                        >
                            {content.displayName}
                        </Text>
                        {profile?.title && (
                            <Text style={styles.jobTitle}>{profile.title}</Text>
                        )}
                    </View>
                </View>
                {content.hasContacts && (
                    <View style={styles.contacts}>{contactRows}</View>
                )}
            </View>

            {order.map((key) => sections[key])}

            <TemplateFooter content={content} accent={accent} />
        </Page>
    );
}

