import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Linking
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { useTheme } from '../../theme';

export const TransporterPickups = ({ navigation }: any) => {
    const { deliveries, updateStatus } = useDeliveryStore();
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;
    const [refreshing, setRefreshing] = useState(false);

    // Get deliveries assigned to this transporter that need pickup
    const pickups = deliveries.filter(d =>
        d.transporterId === user?.id &&
        (d.status === 'Accepted' || d.status === 'In Transit') &&
        d.pickupStatus !== 'completed'
    );

    const onRefresh = () => {
        setRefreshing(true);
        setTimeout(() => setRefreshing(false), 1000);
    };

    const handleCall = (phone: string) => {
        if (phone) Linking.openURL(`tel:${phone}`);
    };

    const handleCompletePickup = async (id: string) => {
        try {
            await api.patch(`/deliveries/${id}/pickup`, { pickup_status: 'completed' });
            const { updatePickupStatus } = useDeliveryStore.getState();
            updatePickupStatus(id, 'completed');
            updateStatus(id, 'In Transit');
        } catch (error) {
            console.error('Erreur confirmation ramassage:', error);
        }
    };

    const handleViewDetail = (id: string) => {
        navigation.navigate('PickupDetail', { deliveryId: id });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#16083A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <Text style={styles.headerTitle}>📦 Espace Ramassage</Text>
                    <Text style={styles.headerSub}>Colis à récupérer chez les clients</Text>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {pickups.length === 0 ? (
                    <View style={styles.empty}>
                        <FontAwesome5 name="check-double" size={50} color={colors.success} style={{ opacity: 0.5 }} />
                        <Text style={[theme.typography.h3, { color: colors.text, marginTop: 20 }]}>Tout est récupéré !</Text>
                        <Text style={[theme.typography.body, { color: colors.textMuted, textAlign: 'center', marginTop: 10 }]}>
                            Vous n'avez pas de nouveaux ramassages prévus pour le moment.
                        </Text>
                    </View>
                ) : (
                    pickups.map(item => (
                        <TouchableOpacity key={item.id} onPress={() => handleViewDetail(item.id)} activeOpacity={0.9}>
                            <GlassCard style={styles.card}>
                                <View style={styles.cardHeader}>
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{item.trackingCode}</Text>
                                    </View>
                                    <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{item.date}</Text>
                                </View>

                                <View style={styles.infoRow}>
                                    <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                                        <FontAwesome5 name="user" size={14} color={colors.primary} />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Client</Text>
                                        <Text style={[theme.typography.subtitle, { color: colors.text }]}>{item.clientName}</Text>
                                    </View>
                                    <TouchableOpacity
                                        style={[styles.callBtn, { backgroundColor: colors.success + '20' }]}
                                        onPress={() => handleCall(item.pickupPhone)}
                                    >
                                        <FontAwesome5 name="phone-alt" size={14} color={colors.success} />
                                    </TouchableOpacity>
                                </View>

                                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                                <View style={styles.infoRow}>
                                    <View style={[styles.iconBox, { backgroundColor: colors.warning + '15' }]}>
                                        <FontAwesome5 name="map-marker-alt" size={14} color={colors.warning} />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 12 }}>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Adresse de Ramassage</Text>
                                        <Text style={[theme.typography.body, { color: colors.text, fontWeight: '600' }]} numberOfLines={1}>
                                            {item.pickupAddress || 'Adresse non fournie'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.footer}>
                                    <View style={styles.packageInfo}>
                                        <FontAwesome5 name="box" size={12} color={colors.textMuted} />
                                        <Text style={[styles.footerText, { color: colors.textMuted }]}>{item.packageType} • {item.weight}</Text>
                                    </View>
                                    <GlowingButton
                                        title="Confirmer Ramassage"
                                        onPress={() => handleCompletePickup(item.id)}
                                        size="sm"
                                        fullWidth={false}
                                    />
                                </View>
                            </GlassCard>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 24 },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff', paddingTop: 8 },
    headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
    content: { padding: 16, paddingBottom: 100 },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 80, paddingHorizontal: 40 },
    card: { marginBottom: 16, padding: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    badge: { backgroundColor: 'rgba(0,212,255,0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
    badgeText: { fontSize: 10, fontWeight: '700', color: '#00D4FF' },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
    iconBox: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    callBtn: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
    divider: { height: 1, marginVertical: 12, opacity: 0.5 },
    footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, paddingTop: 12, borderTopWidth: 0.5, borderTopColor: 'rgba(0,0,0,0.05)' },
    packageInfo: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    footerText: { fontSize: 12, fontWeight: '600' },
});
