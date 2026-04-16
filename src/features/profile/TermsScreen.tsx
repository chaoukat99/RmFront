import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import { useTheme } from '../../theme';

export const TermsScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0D1424'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>CGU Clients</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <GlassCard style={styles.card}>
                    <Text style={[styles.title, { color: colors.text }]}>RM TAWSSIL</Text>
                    <Text style={styles.subtitle}>CONDITIONS GÉNÉRALES D'UTILISATION (CGU){'\n'}CLIENTS EXPÉDITEURS</Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>PRÉAMBULE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») définissent les modalités d'accès et d'utilisation de la plateforme numérique RM TAWSSIL (ci-après « l'Application » ou « la Plateforme ») par tout utilisateur souhaitant expédier un colis (ci-après « le Client » ou « l'Expéditeur »). L'Application met en relation des Clients avec des Transporteurs Indépendants.{'\n'}
                        L'Application est exploitée par la société RM TAWSSIL, SARL AU, siège social : 29 Rue Mohamed El Baamrani, Résidence Sara 2, ETG 2, N°206, Casablanca — Maroc. RC : 602707 Casablanca. IF : 72016944. ICE : 003829098000058.{'\n'}
                        Les présentes CGU s'appliquent à tout Client, qu'il soit un particulier (consommateur au sens de la loi n°31-08) ou un professionnel... En créant un compte, le Client accepte sans réserve l'intégralité des présentes CGU.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 1 — RÔLE DE LA PLATEFORME — INTERMÉDIAIRE TECHNOLOGIQUE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        RM TAWSSIL opère exclusivement en tant que fournisseur de solution logicielle (SaaS). La Société n'a pas la qualité de transporteur, de commissionnaire de transport, d'organisateur de transport ni de logisticien.{'\n'}
                        Le contrat de transport est conclu directement et exclusivement entre le Client et le Transporteur Indépendant. RM TAWSSIL n'intervient à aucun moment dans la fixation du prix de la course, la prise en charge, la garde ou la livraison matérielle des marchandises.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 2 — OBLIGATIONS ET DÉCLARATIONS DE L'EXPÉDITEUR</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        L'Expéditeur est le seul responsable de l'exactitude des informations fournies lors de la création d'une demande d'expédition : nature et description de la marchandise, poids, dimensions, valeur déclarée, adresse d'enlèvement et adresse de destination.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 3 — MARCHANDISES RÉGLEMENTÉES, ILLICITES ET INTERDITES</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Il est strictement et formellement interdit d'utiliser la Plateforme RM TAWSSIL pour organiser le transport des biens suivants : Stupéfiants, drogues, armes à feu, munitions, explosifs, métaux précieux...
                    </Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Responsabilité pénale, civile et douanière exclusive de l'Expéditeur</Text>
                        <Text style={styles.warningText}>
                            En cas de dissimulation ou de fausse déclaration sur la nature du colis, l'Expéditeur engage sa responsabilité pénale, civile et douanière exclusive. L'Expéditeur s'engage irrévocablement à garantir et indemniser intégralement RM TAWSSIL... sans limitation de montant.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 6 — RESPONSABILITÉ — LIMITATION ET RÉPARTITION</Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Délai de forclusion — Sanction du silence</Text>
                        <Text style={styles.warningText}>
                            Tout sinistre non déclaré dans le délai de vingt-quatre (24) heures est réputé accepté par le Transporteur, qui perd tout droit à se prévaloir de la responsabilité d'un tiers ou d'un cas de force majeure. RM TAWSSIL peut alors indemniser directement le Client et exercer un recours en remboursement intégral contre le Transporteur.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 10 — OBLIGATIONS DU CLIENT ET COMPORTEMENTS PROHIBÉS</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Afin de préserver l'intégrité de la Plateforme RM TAWSSIL, il est strictement interdit au Client de se livrer à toute activité visant à esquiver, manipuler ou contourner les algorithmes...
                    </Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Lutte contre la fraude — Sanctions</Text>
                        <Text style={styles.warningText}>
                            Tout manquement peut entraîner, selon sa gravité : un avertissement, une suspension temporaire, ou une résiliation immédiate sans remboursement. Les manquements constitutifs d'infractions pénales seront signalés aux autorités compétentes.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 12 — RÈGLEMENT DES LITIGES</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Toute demande d'assistance ou réclamation doit être exclusivement soumise via l'email support : <Text style={{ fontWeight: 'bold' }}>support@rm-tawssil.ma</Text>.{'\n'}
                        À défaut de résolution amiable, compétence exclusive est attribuée au Tribunal de Commerce de Casablanca, régi par le droit marocain.
                    </Text>

                    <View style={styles.footer}>
                        <Text style={[styles.footerText, { color: colors.textMuted }]}>
                            En créant un compte sur la Plateforme, le Client reconnaît avoir lu, compris et accepté sans réserve l'intégralité des présentes CGU.
                        </Text>
                    </View>
                </GlassCard>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: 20 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    content: { padding: 16, paddingBottom: 40 },
    card: { padding: 20 },
    title: { fontSize: 22, fontWeight: '900', textAlign: 'center', marginBottom: 5 },
    subtitle: { fontSize: 13, fontWeight: '800', textAlign: 'center', marginBottom: 30, color: '#64748B' },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', marginTop: 20, marginBottom: 12, letterSpacing: 0.5 },
    paragraph: { fontSize: 13, lineHeight: 20, marginBottom: 12, textAlign: 'justify' },
    warningBox: {
        backgroundColor: '#FEF2F2',
        borderColor: '#EF4444',
        borderWidth: 2,
        borderRadius: 12,
        padding: 16,
        marginVertical: 10,
    },
    warningTitle: { color: '#B91C1C', fontWeight: 'bold', fontSize: 14, marginBottom: 8, textTransform: 'uppercase' },
    warningText: { color: '#991B1B', fontSize: 13, lineHeight: 19, fontWeight: '600' },
    footer: { marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: 'rgba(0,0,0,0.05)', alignItems: 'center' },
    footerText: { fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
});
