/**
 * Pied de page commun aux 4 templates PDF : nom du propriétaire,
 * mention Luminara et numérotation des pages (répété sur chaque page).
 */
import { Text, View, StyleSheet } from "@react-pdf/renderer";
import type { ResumeContent } from "./resume-content";

const styles = StyleSheet.create({
    footer: {
        position: "absolute",
        bottom: 20,
        left: 32,
        right: 32,
        paddingTop: 7,
        borderTopWidth: 1,
        borderTopColor: "#E2E8F0",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        color: "#64748B",
        fontSize: 7,
    },
    footerBrand: {
        fontWeight: "bold",
    },
});

export function TemplateFooter({
    content,
    accent,
}: {
    content: ResumeContent;
    accent: string;
}) {
    const { t, displayName, lang } = content;

    return (
        <View style={styles.footer} fixed>
            <Text style={[styles.footerBrand, { color: accent }]}>
                {displayName}
            </Text>
            <Text>
                Luminara · {t.footer} · {lang.toUpperCase()}
            </Text>
            <Text
                render={({ pageNumber, totalPages }) =>
                    `${t.page} ${pageNumber} ${t.of} ${totalPages}`
                }
            />
        </View>
    );
}
