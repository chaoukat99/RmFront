import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import { useTheme } from '../../theme';

export const TransporterTermsScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F172A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>CGU Transporteurs</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <GlassCard style={styles.card}>
                    <Text style={[styles.title, { color: colors.text }]}>RM TAWSSIL</Text>
                    <Text style={styles.subtitle}>CONDITIONS GÉNÉRALES D'UTILISATION{'\n'}TRANSPORTEURS</Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>PRÉAMBULE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») ont pour objet de définir les modalités et conditions dans lesquelles la plateforme logicielle RM TAWSSIL (ci-après « l'Application » ou « la Plateforme ») fournit un outil numérique de mise en relation entre des clients finaux (ci-après « les Clients ») et des prestataires de transport indépendants (ci-après « le Transporteur »).
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        L'Application est exploitée par la société RM TAWSSIL, Société à Responsabilité Limitée à Associé Unique de droit marocain, dont le siège social est situé au 29 Rue Mohamed El Baamrani, Résidence Sara 2, ETG 2, N°206, Casablanca — Maroc. RC : 602707 Casablanca. IF : 72016944. ICE : 003829098000058.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Les présentes CGU sont applicables à tout Transporteur accédant à la Plateforme, quelle que soit sa nationalité ou son pays d'établissement, sur tout territoire mondial où RM TAWSSIL est active ou en cours de déploiement. L'utilisation de l'Application implique l'acceptation pleine, entière et irrévocable des présentes CGU.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        RM TAWSSIL se réserve le droit de modifier les présentes CGU à tout moment. Toute modification sera notifiée au Transporteur par voie électronique avec un préavis de trente (30) jours. L'utilisation continue de la Plateforme après ce délai vaut acceptation des nouvelles CGU.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 1 — OBJET, NATURE DU PARTENARIAT ET MODÈLE ÉCONOMIQUE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Les présentes Conditions Générales d'Utilisation (ci-après « CGU ») régissent l'ensemble de la relation entre RM TAWSSIL (Société à Responsabilité Limitée à Associé Unique de droit marocain, RC Casablanca n° 602707, IF : 72016944, ICE : 003829098000058, Siège : 29 Rue Mohamed El Baamrani, Résidence Sara 2, ETG 2, N°206, Casablanca, représentée par M. MOKHTARI ALI, Gérant Unique) et tout Transporteur accédant à la Plateforme. Elles définissent les conditions d'accès à la Plateforme SaaS, les obligations commerciales du partenariat, et les droits et obligations de chaque partie.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        1.1. Modèle économique SaaS — Intermédiaire technologique neutre{'\n'}
                        RM TAWSSIL est exclusivement une société d'édition de logiciels. Elle fournit un accès à sa plateforme technologique moyennant le paiement d'un abonnement selon le modèle Software as a Service (SaaS).{'\n'}
                        La Société n'organise pas le transport, ne sélectionne pas les prestataires de transport, ne fixe pas les tarifs des expéditions et n'intervient à aucun stade dans l'exécution matérielle des prestations logistiques. Le prix de chaque expédition est librement négocié et payé directement entre le Client et le Transporteur, sans aucune prise de commission par RM TAWSSIL sur les transactions réalisées.{'\n'}
                        La Plateforme agit exclusivement en tant qu'intermédiaire technologique neutre. Elle ne peut être qualifiée de transporteur, de commissionnaire de transport, d'organisateur de transport ou d'employeur à l'égard des Transporteurs utilisant ses services.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        1.2. Nature du partenariat{'\n'}
                        Les présentes CGU établissent une relation commerciale entre deux entités indépendantes. Elles ne créent aucun lien de subordination, aucun contrat de travail, aucun mandat d'intérêt commun, ni aucune société en participation entre les parties. Le Transporteur conserve son entière indépendance dans l'organisation de son activité.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        1.4. Limites de la sécurité hors ligne{'\n'}
                        RM TAWSSIL prend des mesures raisonnables pour maintenir la Plateforme dans un environnement sûr. Malgré ces efforts, RM TAWSSIL reconnaît les limites de la capacité d'une plateforme en ligne à faciliter la sécurité hors ligne. RM TAWSSIL n'a de contrôle ni sur la qualité ni sur la sécurité inhérente aux opérations de transport réalisées par les Transporteurs.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 2 — STATUT DU TRANSPORTEUR ET INDÉPENDANCE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        Le Transporteur intervient exclusivement en qualité de professionnel indépendant. Il est libre d'exercer simultanément toute autre activité professionnelle, d'utiliser d'autres plateformes de mise en relation et d'organiser son activité comme il l'entend...
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        2.1. Exclusion de tout lien de subordination{'\n'}
                        La relation entre RM TAWSSIL et le Transporteur est exclusivement une relation commerciale entre professionnels indépendants. Les présentes CGU ne créent aucun contrat de travail, aucun lien de subordination...
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        2.4. Obligations de comportement{'\n'}
                        Le Transporteur n'autorisera aucune tierce personne à l'accompagner dans son véhicule pendant l'exécution d'une mission, sauf accord préalable explicite du Client expéditeur.
                    </Text>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 4 — PROTECTION DU RÉSEAU — NON-DÉTOURNEMENT DE CLIENTÈLE</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        4.2. Interdiction de non-détournement — Pendant le Contrat{'\n'}
                        De contacter directement les Clients expéditeurs ou destinataires dont il a eu connaissance dans le cadre de ses missions RM TAWSSIL, dans le but de leur proposer des services de transport en dehors de la Plateforme.
                    </Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Violation du non-détournement — Sanctions</Text>
                        <Text style={styles.warningText}>
                            La violation de la présente clause constitue une faute grave entraînant : (i) la résiliation immédiate du Contrat sans préavis ni indemnité, (ii) le déréférencement définitif de la Plateforme, et (iii) le paiement d'une indemnité forfaitaire immédiatement exigible égale à six (6) mois d'abonnement calculés sur la moyenne des trois derniers mois, sans préjudice de tout dommage complémentaire démontré par RM TAWSSIL.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 7 — RESPONSABILITÉ, SINISTRES ET INDEMNISATION</Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Délai de forclusion — Sanction du silence</Text>
                        <Text style={styles.warningText}>
                            Tout sinistre non déclaré dans le délai de vingt-quatre (24) heures est réputé accepté par le Transporteur, qui perd tout droit à se prévaloir de la responsabilité d'un tiers ou d'un cas de force majeure. RM TAWSSIL peut alors indemniser directement le Client et exercer un recours en remboursement intégral contre le Transporteur.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 8 — INSPECTION ET ASSURANCE OBLIGATOIRE</Text>
                    <View style={styles.warningBox}>
                        <Text style={styles.warningTitle}>Absence d'assurance valide — Sanction immédiate</Text>
                        <Text style={styles.warningText}>
                            Toute période d'activité sans assurance valide constitue une faute grave entraînant la suspension immédiate et automatique, sans mise en demeure préalable. En cas de sinistre survenu sans assurance, le Transporteur est personnellement et intégralement responsable de l'indemnisation du Client et de RM TAWSSIL.
                        </Text>
                    </View>

                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>ARTICLE 10 — GÉOLOCALISATION ET DONNÉES PERSONNELLES</Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        10.1. Données de mission{'\n'}
                        Le Transporteur consent expressément à la collecte et au traitement des données relatives aux missions (adresses d'enlèvement, adresses de livraison, statuts de mission, horodatages) afin d'assurer le bon fonctionnement du service et la preuve contractuelle. La géolocalisation en temps réel a été supprimée.
                    </Text>
                    <Text style={[styles.paragraph, { color: colors.textSecondary }]}>
                        10.5. Droits du Transporteur{'\n'}
                        Pour exercer ses droits sur ses données personnelles, adresser une demande à : <Text style={{ fontWeight: 'bold' }}>support@rm-tawssil.ma</Text>.
                    </Text>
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
});
