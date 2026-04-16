import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard } from '../../components';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

export const DataExportScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);
    const [exported, setExported] = useState(false);

    const handleExport = async () => {
        Alert.alert(
            'Exporter mes données',
            'Votre dossier de données personnelles sera préparé et vous sera envoyé par email sous 30 jours conformément à la loi n°09-08. Confirmer ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Confirmer',
                    onPress: async () => {
                        try {
                            setLoading(true);
                            await api.post('/auth/export-data');
                            setExported(true);
                            Alert.alert(
                                '✅ Demande enregistrée',
                                `Votre demande d'export a été enregistrée. Vous recevrez vos données à l'adresse ${user?.email} dans un délai maximum de 30 jours.`
                            );
                        } catch (err: any) {
                            Alert.alert('Erreur', err.response?.data?.error || 'Une erreur est survenue.');
                        } finally {
                            setLoading(false);
                        }
                    }
                }
            ]
        );
    };

    const DATA_CATEGORIES = [
        { icon: 'user', label: 'Données d\'identité', desc: 'Nom, email, téléphone, adresse' },
        { icon: 'box', label: 'Historique des livraisons', desc: 'Toutes vos demandes et expéditions' },
        { icon: 'map-marker-alt', label: 'Adresses de mission', desc: 'Adresses d\'enlèvement et de livraison' },
        { icon: 'star', label: 'Évaluations', desc: 'Notes et commentaires donnés/reçus' },
        { icon: 'headset', label: 'Tickets support', desc: 'Historique de vos réclamations' },
        { icon: 'sign-in-alt', label: 'Logs de connexion', desc: 'Dates et heures de vos connexions' },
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
                        <Text style={styles.headerTitle}>Mes données personnelles</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Rights badge */}
                <View style={[styles.rightsBadge, { backgroundColor: colors.primary + '12', borderColor: colors.primary + '30' }]}>
                    <FontAwesome5 name="balance-scale" size={18} color={colors.primary} />
                    <View style={{ flex: 1, marginLeft: 12 }}>
                        <Text style={[styles.rightsTitle, { color: colors.primary }]}>Droit à la portabilité</Text>
                        <Text style={[styles.rightsDesc, { color: colors.textSecondary }]}>
                            Conformément à l'article 7 de la loi n°09-08, vous avez le droit d'obtenir
                            une copie de toutes vos données personnelles dans un format lisible.
                        </Text>
                    </View>
                </View>

                {/* Data included */}
                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Données incluses dans l'export</Text>
                    {DATA_CATEGORIES.map((item, i) => (
                        <View key={i} style={[styles.dataRow, i < DATA_CATEGORIES.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                            <View style={[styles.dataIcon, { backgroundColor: colors.primary + '15' }]}>
                                <FontAwesome5 name={item.icon} size={14} color={colors.primary} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={[styles.dataLabel, { color: colors.text }]}>{item.label}</Text>
                                <Text style={[styles.dataDesc, { color: colors.textMuted }]}>{item.desc}</Text>
                            </View>
                            <FontAwesome5 name="check-circle" size={14} color="#10B981" />
                        </View>
                    ))}
                </GlassCard>

                {/* Process info */}
                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Comment ça fonctionne</Text>
                    {[
                        { step: '1', text: 'Vous confirmez la demande d\'export' },
                        { step: '2', text: 'Nous préparons votre dossier (délai légal : 30 jours)' },
                        { step: '3', text: `Vous recevez un email à ${user?.email} avec votre archive` },
                        { step: '4', text: 'Le fichier est au format JSON (lisible et réutilisable)' },
                    ].map((item, i) => (
                        <View key={i} style={styles.stepRow}>
                            <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
                                <Text style={styles.stepNum}>{item.step}</Text>
                            </View>
                            <Text style={[styles.stepText, { color: colors.textSecondary }]}>{item.text}</Text>
                        </View>
                    ))}
                </GlassCard>

                {/* Export button */}
                <TouchableOpacity
                    style={[styles.exportBtn, exported && styles.exportedBtn, { opacity: loading ? 0.7 : 1 }]}
                    onPress={handleExport}
                    disabled={loading || exported}
                    activeOpacity={0.8}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : exported ? (
                        <>
                            <FontAwesome5 name="check" size={16} color="#fff" />
                            <Text style={styles.exportBtnText}>Demande envoyée</Text>
                        </>
                    ) : (
                        <>
                            <FontAwesome5 name="download" size={16} color="#fff" />
                            <Text style={styles.exportBtnText}>Demander l'export de mes données</Text>
                        </>
                    )}
                </TouchableOpacity>

                <Text style={[styles.legalNote, { color: colors.textMuted }]}>
                    Cette fonctionnalité est garantie par la loi n°09-08 relative à la protection des données personnelles au Maroc. Toute demande sera traitée dans un délai maximum de trente (30) jours.
                </Text>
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
    content: { padding: 16, paddingBottom: 40, gap: 14 },
    rightsBadge: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 14, borderWidth: 1 },
    rightsTitle: { fontSize: 15, fontWeight: '800', marginBottom: 6 },
    rightsDesc: { fontSize: 13, lineHeight: 19 },
    card: { padding: 20 },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 16 },
    dataRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
    dataIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    dataLabel: { fontSize: 14, fontWeight: '600' },
    dataDesc: { fontSize: 12, marginTop: 2 },
    stepRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    stepBadge: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
    stepNum: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    stepText: { flex: 1, marginLeft: 12, fontSize: 13, lineHeight: 19 },
    exportBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        backgroundColor: '#1E40AF',
        borderRadius: 16,
        paddingVertical: 16,
    },
    exportedBtn: { backgroundColor: '#10B981' },
    exportBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
    legalNote: { fontSize: 11, textAlign: 'center', lineHeight: 17, paddingHorizontal: 8 },
});
