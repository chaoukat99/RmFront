import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import { useTheme } from '../../theme';

export const PrivacyScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    const RIGHTS = [
        {
            icon: 'eye',
            title: 'Droit d\'accès',
            desc: 'Obtenir une copie de vos données',
            action: 'Voir mes données',
            route: 'DataExport',
        },
        {
            icon: 'pen',
            title: 'Droit de rectification',
            desc: 'Corriger vos informations personnelles',
            action: 'Modifier mon profil',
            route: 'EditProfile',
        },
        {
            icon: 'bell-slash',
            title: 'Droit d\'opposition',
            desc: 'Refuser les communications non essentielles',
            action: 'Gérer les notifications',
            route: 'NotificationPrefs',
        },
        {
            icon: 'download',
            title: 'Droit à la portabilité',
            desc: 'Exporter vos données dans un format lisible',
            action: 'Exporter mes données',
            route: 'DataExport',
        },
        {
            icon: 'trash-alt',
            title: 'Droit à l\'effacement',
            desc: 'Supprimer définitivement votre compte',
            action: 'Gérer mon compte',
            route: null,
        },
    ];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F172A'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Sécurité & Confidentialité</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

                {/* CNDP badge */}
                <View style={[styles.cndpBadge, { backgroundColor: colors.primary + '12', borderColor: colors.primary + '30' }]}>
                    <FontAwesome5 name="shield-alt" size={18} color={colors.primary} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[styles.cndpTitle, { color: colors.primary }]}>Conformité CNDP — Loi n°09-08</Text>
                        <Text style={[styles.cndpDesc, { color: colors.textSecondary }]}>
                            RM TAWSSIL protège vos données personnelles conformément à la loi marocaine relative à la protection des personnes physiques. Vos droits sont exercisables à tout moment.
                        </Text>
                    </View>
                </View>

                {/* Your rights */}
                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Vos droits (Art. 7 à 14 — Loi 09-08)</Text>
                    {RIGHTS.map((right, i) => (
                        <TouchableOpacity
                            key={i}
                            style={[styles.rightRow, i < RIGHTS.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}
                            onPress={() => right.route ? navigation.navigate(right.route) : navigation.goBack()}
                            activeOpacity={0.7}
                        >
                            <View style={[styles.rightIcon, { backgroundColor: colors.primary + '15' }]}>
                                <FontAwesome5 name={right.icon} size={14} color={colors.primary} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={[styles.rightTitle, { color: colors.text }]}>{right.title}</Text>
                                <Text style={[styles.rightDesc, { color: colors.textMuted }]}>{right.desc}</Text>
                            </View>
                            <View style={[styles.actionBadge, { backgroundColor: colors.primary + '15' }]}>
                                <Text style={[styles.actionText, { color: colors.primary }]}>{right.action}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Données collectées & finalités</Text>
                    {[
                        { label: 'Identité', value: 'Nom, email, téléphone', purpose: 'Gestion du compte' },
                        { label: 'Localisation', value: 'Zone géographique', purpose: 'Mise en relation' },
                        { label: 'Documents', value: 'CIN, Permis, Assurance', purpose: 'Vérification légale (Transporteurs)' },
                        { label: 'Transactions', value: 'Historique des livraisons', purpose: 'Contrat de service' },
                        { label: 'Logs', value: 'Connexions, horodatages', purpose: 'Sécurité & preuve (Loi 53-05)' },
                    ].map((item, i) => (
                        <View key={i} style={[styles.dataRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
                            <Text style={[styles.dataLabel, { color: colors.text }]}>{item.label}</Text>
                            <View>
                                <Text style={[styles.dataValue, { color: colors.textSecondary }]}>{item.value}</Text>
                                <Text style={[styles.dataPurpose, { color: colors.textMuted }]}>{item.purpose}</Text>
                            </View>
                        </View>
                    ))}
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Conservation des données</Text>
                    <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                        • Données de compte : durée de vie du compte + 12 mois après suppression{'\n'}
                        • Données de mission (adresses, statuts) : 5 ans (preuve contractuelle){'\n'}
                        • Logs de connexion : 12 mois (sécurité){'\n'}
                        • Documents vérification identité : durée légale applicable
                    </Text>
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Contact DPO</Text>
                    <Text style={[styles.bodyText, { color: colors.textSecondary }]}>
                        Pour toute demande relative à vos données personnelles :{'\n\n'}
                        <Text style={{ fontWeight: 'bold' }}>support@rm-tawssil.ma</Text>{'\n'}
                        Délai de réponse : 30 jours maximum (légal)
                    </Text>
                </GlassCard>

                <View style={styles.footer}>
                    <Text style={[styles.footerText, { color: colors.textMuted }]}>
                        Conformité CNDP n° [En cours]{'\n'}© {new Date().getFullYear()} RM TAWSSIL — Tous droits réservés
                    </Text>
                </View>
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
    content: { padding: 16, paddingBottom: 40, gap: 12 },
    cndpBadge: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 14, borderWidth: 1 },
    cndpTitle: { fontSize: 14, fontWeight: '800', marginBottom: 6 },
    cndpDesc: { fontSize: 13, lineHeight: 19 },
    card: { padding: 20 },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 16 },
    rightRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
    rightIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    rightTitle: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
    rightDesc: { fontSize: 12 },
    actionBadge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    actionText: { fontSize: 11, fontWeight: '700' },
    dataRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, alignItems: 'flex-start' },
    dataLabel: { fontSize: 13, fontWeight: '700', flex: 1 },
    dataValue: { fontSize: 13, textAlign: 'right' },
    dataPurpose: { fontSize: 11, textAlign: 'right', marginTop: 2 },
    bodyText: { fontSize: 13, lineHeight: 22 },
    footer: { alignItems: 'center', marginTop: 8 },
    footerText: { fontSize: 11, textAlign: 'center', lineHeight: 18 },
});
