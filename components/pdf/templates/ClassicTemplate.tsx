/**
 * Template « Classique » : police Times, en-tête centré, titres small-caps avec filet d'accent. Style intemporel type CV européen.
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

const NAVY = "#1A2332";
const TEXT = "#222222";
const MUTED = "#555555";

const styles = StyleSheet.create({
    page: {
        paddingTop: 40,
        paddingBottom: 48,
        paddingHorizontal: 52,
        fontFamily: "Times-Roman",
        fontSize: 10,
        color: TEXT,
        backgroundColor: "#FFFFFF",
        lineHeight: 1.5,
    },
    header: {
        alignItems: "center",
        marginBottom: 18,
        paddingBottom: 12,
        borderBottomWidth: 1.5,
        borderBottomColor: NAVY,
    },
    photo: {
        width: 66,
        height: 66,
        borderRadius: 33,
        borderWidth: 1.5,
        marginBottom: 8,
        objectFit: "cover",
    },
    name: {
        fontFamily: "Times-Bold",
        fontSize: 24,
        color: NAVY,
        textTransform: "uppercase",
        letterSpacing: 3,
        textAlign: "center",
        lineHeight: 1.2,
    },
    jobTitle: {
        fontSize: 11.5,
        color: MUTED,
        marginTop: 4,
        textAlign: "center",
    },
    contactLine: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        marginTop: 8,
    },
    contactItem: {
        fontSize: 8.5,
        color: MUTED,
        marginHorizontal: 5,
    },
    section: {
        marginBottom: 13,
    },
    sectionTitle: {
        fontFamily: "Times-Bold",
        fontSize: 11,
        color: NAVY,
        textTransform: "uppercase",
        letterSpacing: 1.6,
        textAlign: "center",
        marginBottom: 7,
    },
    sectionRule: {
        flexDirection: "row",
        justifyContent: "center",
        marginBottom: 8,
    },
    sectionRuleBar: {
        width: 52,
        height: 1.5,
    },
    sectionDescription: {
        fontSize: 10,
        lineHeight: 1.6,
        textAlign: "justify",
    },
    entry: {
        marginBottom: 9,
    },
    entryHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: 8,
    },
    entryTitle: {
        flex: 1,
        flexShrink: 1,
        minWidth: 0,
        fontFamily: "Times-Bold",
        fontSize: 10.5,
        color: NAVY,
    },
    entryPeriod: {
        flexShrink: 0,
        fontSize: 9,
        color: MUTED,
        textAlign: "right",
        maxWidth: 110,
    },
    entryCompany: {
        fontSize: 10,
        color: MUTED,
        fontStyle: "italic",
        marginBottom: 3,
    },
    bullet: {
        flexDirection: "row",
        marginBottom: 2.5,
        paddingRight: 4,
    },
    bulletDot: {
        width: 12,
        flexShrink: 0,
        color: TEXT,
        fontSize: 10,
    },
    bulletText: {
        flex: 1,
        flexShrink: 1,
        fontSize: 9.5,
        lineHeight: 1.5,
    },
    tagsText: {
        fontSize: 9.5,
        lineHeight: 1.7,
        textAlign: "center",
    },
    languageContainer: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
    },
    languageItem: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 10,
        marginBottom: 4,
    },
    languageName: {
        fontFamily: "Times-Bold",
        fontSize: 9.5,
        color: NAVY,
    },
    languageLevel: {
        fontSize: 9.5,
        color: MUTED,
    },
    interestsText: {
        fontSize: 9.5,
        textAlign: "center",
    },
});

function contactItems(content: TemplateProps["content"]) {
    const { profile, linkedinUrl, githubUrl, portfolioUrl } = content;
    const items: React.ReactNode[] = [];

    if (profile?.email) {
        items.push(
            <Text key="email" style={styles.contactItem}>
                {truncateText(profile.email, 34)}
            </Text>
        );
    }
    if (profile?.phone) {
        items.push(
            <Text key="phone" style={styles.contactItem}>
                {profile.phone}
            </Text>
        );
    }
    if (profile?.address) {
        items.push(
            <Text key="address" style={styles.contactItem}>
                {profile.address}
            </Text>
        );
    }
    if (profile?.linkedin) {
        items.push(
            <Link
                key="linkedin"
                src={linkedinUrl ?? "#"}
                style={styles.contactItem}
            >
                {formatUrl(profile.linkedin, 30)}
            </Link>
        );
    }
    if (profile?.github) {
        items.push(
            <Link
                key="github"
                src={githubUrl ?? "#"}
                style={styles.contactItem}
            >
                {formatUrl(profile.github, 30)}
            </Link>
        );
    }
    if (profile?.portfolio) {
        items.push(
            <Link
                key="portfolio"
                src={portfolioUrl ?? "#"}
                style={styles.contactItem}
            >
                {formatUrl(profile.portfolio, 30)}
            </Link>
        );
    }

    return items
        .flatMap((item, index) =>
            index === 0
                ? [item]
                : [
                      <Text key={`sep-${index}`} style={styles.contactItem}>
                          ·
                      </Text>,
                      item,
                  ]
        );
}

export function ClassicTemplate({ content, accent, order }: TemplateProps) {
    const { t, profile, experiences, education, skills, languages, interests } =
        content;

    const sectionTitle = (title: string) => (
        <>
            <Text style={styles.sectionTitle}>{title}</Text>
            <View style={styles.sectionRule}>
                <View
                    style={[styles.sectionRuleBar, { backgroundColor: accent }]}
                />
            </View>
        </>
    );

    const sections: Record<string, React.ReactNode> = {
        summary: profile?.summary?.trim() ? (
            <View key="summary" style={styles.section}>
                {sectionTitle(t.profile)}
                <Text style={styles.sectionDescription}>{profile.summary}</Text>
            </View>
        ) : null,

        experiences: experiences.length > 0 ? (
            <View key="experiences" style={styles.section}>
                {sectionTitle(t.experience)}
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
                                                {"\u2013"}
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
                {sectionTitle(t.education)}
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
                {sectionTitle(t.skills)}
                <Text style={styles.tagsText}>
                    {skills.join("  ·  ")}
                </Text>
            </View>
        ) : null,

        languages: languages.length > 0 ? (
            <View key="languages" style={styles.section}>
                {sectionTitle(t.languages)}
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
                {sectionTitle(t.interests)}
                <Text style={styles.interestsText}>
                    {interests.join("  ·  ")}
                </Text>
            </View>
        ) : null,
    };

    return (
        <Page style={styles.page} wrap>
            <View style={styles.header} wrap={false}>
                {isValidImageSource(content.photoSrc) && (
                    <PDFImage
                        src={content.photoSrc}
                        style={styles.photo}
                    />
                )}
                <Text
                    style={[styles.name, { fontSize: content.nameFontSize + 1 }]}
                >
                    {content.displayName}
                </Text>
                {profile?.title && (
                    <Text style={styles.jobTitle}>{profile.title}</Text>
                )}
                <View style={styles.contactLine}>
                    {contactItems(content)}
                </View>
            </View>

            {order.map((key) => sections[key])}

            <TemplateFooter content={content} accent={accent} />
        </Page>
    );
}
