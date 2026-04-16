import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton } from '../../components';
import { useTheme } from '../../theme';
import api from '../../services/api';

export const NotificationPreferencesScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    const [pushDelivery, setPushDelivery] = useState(true);
    const [pushMessages, setPushMessages] = useState(true);
    const [pushOffers, setPushOffers] = useState(false);
    const [emailTransac, setEmailTransac] = useState(true);
    const [emailNewsletter, setEmailNewsletter] = useState(false);
    const [emailOffers, setEmailOffers] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        try {
            setLoading(true);
            await api.patch('/auth/notification-prefs', {
                push: { delivery: pushDelivery, messages: pushMessages, offers: pushOffers },
                email: { transactional: emailTransac, newsletter: emailNewsletter, offers: emailOffers }
            });
            Alert.alert('Préférences enregistrées', 'Vos choix ont été sauvegardés (Droit d\'opposition — Loi 09-08).', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch {
            Alert.alert('Erreur', 'Impossible de sauvegarder les préférences.');
        } finally {
            setLoading(false);
        }
    };

    const ToggleRow = ({ label, desc, value, onValueChange, locked = false }: any) => (
        <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>
                    {label} {locked && <Text style={{ color: colors.textMuted, fontSize: 11 }}>(obligatoire)</Text>}
                </Text>
                <Text style={[styles.toggleDesc, { color: colors.textMuted }]}>{desc}</Text>
            </View>
            <Switch
                value={value}
                onValueChange={locked ? undefined : onValueChange}
                disabled={locked}
                trackColor={{ false: colors.border, true: colors.primary + '60' }}
                thumbColor={value ? colors.primary : '#f0f0f0'}
            />
        </View>
    );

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
                        <Text style={styles.headerTitle}>Notifications & Emails</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.rightsNote}>
                    <FontAwesome5 name="shield-alt" size={14} color={colors.primary} />
                    <Text style={[styles.rightsText, { color: colors.textSecondary }]}>
                        Droit d'opposition (Art. 12, Loi 09-08 CNDP). Vous pouvez à tout moment refuser la réception de communications non essentielles.
                    </Text>
                </View>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                        <FontAwesome5 name="bell" size={14} /> Notifications Push
                    </Text>
                    <ToggleRow
                        label="Suivi de livraison"
                        desc="Mises à jour statut de vos expéditions"
                        value={pushDelivery}
                        onValueChange={setPushDelivery}
                        locked
                    />
                    <ToggleRow
                        label="Messages"
                        desc="Nouveaux messages de la plateforme"
                        value={pushMessages}
                        onValueChange={setPushMessages}
                    />
                    <ToggleRow
                        label="Offres promotionnelles"
                        desc="Nouveautés et offres RM TAWSSIL"
                        value={pushOffers}
                        onValueChange={setPushOffers}
                    />
                </GlassCard>

                <GlassCard style={styles.card}>
                    <Text style={[styles.sectionTitle, { color: colors.primary }]}>
                        <FontAwesome5 name="envelope" size={14} /> Emails
                    </Text>
                    <ToggleRow
                        label="Emails transactionnels"
                        desc="Confirmations, reçus, alertes de compte"
                        value={emailTransac}
                        onValueChange={setEmailTransac}
                        locked
                    />
                    <ToggleRow
                        label="Newsletter"
                        desc="Actualités et conseils RM TAWSSIL"
                        value={emailNewsletter}
                        onValueChange={setEmailNewsletter}
                    />
                    <ToggleRow
                        label="Offres commerciales"
                        desc="Promotions et offres partenaires"
                        value={emailOffers}
                        onValueChange={setEmailOffers}
                    />
                </GlassCard>

                <GlowingButton title="Enregistrer mes préférences" onPress={handleSave} isLoading={loading} />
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
    rightsNote: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, backgroundColor: 'rgba(30,64,175,0.06)', borderRadius: 12, padding: 14, marginBottom: 4 },
    rightsText: { flex: 1, fontSize: 12, lineHeight: 18 },
    card: { padding: 20 },
    sectionTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 16 },
    toggleRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1 },
    toggleLabel: { fontSize: 14, fontWeight: '600', marginBottom: 3 },
    toggleDesc: { fontSize: 12 },
});
