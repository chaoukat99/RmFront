import React from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import api from '../../services/api';
import { useTheme } from '../../theme';

export const PickupDetailScreen = ({ route, navigation }: any) => {
    const { deliveryId } = route.params;
    const { deliveries, updatePickupStatus, updateStatus } = useDeliveryStore();
    const theme = useTheme();
    const { colors } = theme;

    const delivery = deliveries.find(d => d.id === deliveryId);

    if (!delivery) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <Text style={{ color: colors.text }}>Colis non trouvé</Text>
            </View>
        );
    }

    const handleCall = () => {
        if (delivery.pickupPhone) Linking.openURL(`tel:${delivery.pickupPhone}`);
    };

    const handleCompletePickup = async () => {
        try {
            await api.patch(`/deliveries/${deliveryId}/pickup`, { pickup_status: 'completed' });
            updatePickupStatus(deliveryId, 'completed');
            updateStatus(deliveryId, 'In Transit');
            navigation.goBack();
        } catch (error) {
            console.error('Erreur confirmation ramassage:', error);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#16083A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={18} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Détails du Ramassage</Text>
                    </View>
                    <View style={styles.trackingBadge}>
                        <Text style={styles.trackingCode}>{delivery.trackingCode}</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Status Card */}
                <GlassCard style={styles.section}>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusIcon, { backgroundColor: colors.warning + '20' }]}>
                            <FontAwesome5 name="clock" size={20} color={colors.warning} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[theme.typography.h4, { color: colors.text }]}>Statut: En attente</Text>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>
                                Prévu pour le {delivery.date}
                            </Text>
                        </View>
                    </View>
                </GlassCard>

                {/* Client Information */}
                <Text style={styles.sectionTitle}>Client & Contact</Text>
                <GlassCard style={styles.section}>
                    <View style={styles.infoRow}>
                        <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
                            <FontAwesome5 name="user" size={16} color={colors.primary} />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Expéditeur</Text>
                            <Text style={[theme.typography.subtitle, { color: colors.text }]}>{delivery.clientName}</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.callBtn, { backgroundColor: colors.success + '20' }]}
                            onPress={handleCall}
                        >
                            <FontAwesome5 name="phone-alt" size={16} color={colors.success} />
                        </TouchableOpacity>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.infoRow}>
                        <View style={[styles.iconBox, { backgroundColor: colors.warning + '15' }]}>
                            <FontAwesome5 name="map-marker-alt" size={16} color={colors.warning} />
                        </View>
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Adresse exacte</Text>
                            <Text style={[theme.typography.body, { color: colors.text, fontWeight: '600' }]}>
                                {delivery.pickupAddress}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.callBtn, { backgroundColor: colors.info + '20' }]}
                            onPress={() => Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(delivery.pickupAddress)}`)}
                        >
                            <FontAwesome5 name="directions" size={16} color={colors.info} />
                        </TouchableOpacity>
                    </View>
                </GlassCard>

                {/* Package Details */}
                <Text style={styles.sectionTitle}>Détails du Colis</Text>
                <GlassCard style={styles.section}>
                    <View style={styles.packageGrid}>
                        <View style={styles.packageItem}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Type</Text>
                            <Text style={[theme.typography.body, { color: colors.text, fontWeight: '700' }]}>{delivery.packageType}</Text>
                        </View>
                        <View style={styles.packageItem}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Poids</Text>
                            <Text style={[theme.typography.body, { color: colors.text, fontWeight: '700' }]}>{delivery.weight}</Text>
                        </View>
                        <View style={styles.packageItem}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Dimensions</Text>
                            <Text style={[theme.typography.body, { color: colors.text, fontWeight: '700' }]}>{delivery.dimensions || 'N/A'}</Text>
                        </View>
                    </View>

                    {delivery.description && (
                        <>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 4 }]}>Instructions spécials</Text>
                            <Text style={[theme.typography.body, { color: colors.text }]}>{delivery.description}</Text>
                        </>
                    )}

                    <View style={styles.featuresRow}>
                        {delivery.urgent && (
                            <View style={[styles.tag, { backgroundColor: colors.danger + '15' }]}>
                                <FontAwesome5 name="bolt" size={10} color={colors.danger} />
                                <Text style={[styles.tagText, { color: colors.danger }]}>URGENT</Text>
                            </View>
                        )}
                        {delivery.insured && (
                            <View style={[styles.tag, { backgroundColor: colors.success + '15' }]}>
                                <FontAwesome5 name="shield-alt" size={10} color={colors.success} />
                                <Text style={[styles.tagText, { color: colors.success }]}>ASSURÉ</Text>
                            </View>
                        )}
                    </View>
                </GlassCard>

                {/* Destinations */}
                <Text style={styles.sectionTitle}>Itinéraire</Text>
                <GlassCard style={styles.section}>
                    <View style={styles.routeRow}>
                        <View style={styles.routeIcons}>
                            <View style={[styles.dot, { backgroundColor: colors.warning }]} />
                            <View style={[styles.routeLine, { backgroundColor: colors.border }]} />
                            <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                        </View>
                        <View style={styles.routeText}>
                            <View>
                                <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Origine (Ramassage)</Text>
                                <Text style={[theme.typography.subtitle, { color: colors.text }]}>{delivery.from}</Text>
                            </View>
                            <View style={{ marginTop: 20 }}>
                                <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Destination</Text>
                                <Text style={[theme.typography.subtitle, { color: colors.text }]}>{delivery.to}</Text>
                            </View>
                        </View>
                    </View>
                </GlassCard>

                <View style={styles.actions}>
                    <GlowingButton
                        title="Confirmer le Ramassage"
                        onPress={handleCompletePickup}
                        variant="primary"
                    />
                    <TouchableOpacity
                        style={[styles.chatBtn, { borderColor: colors.primary }]}
                        onPress={() => navigation.navigate('Chat', { deliveryId: delivery.id, name: delivery.clientName })}
                    >
                        <FontAwesome5 name="comment-dots" size={16} color={colors.primary} />
                        <Text style={[styles.chatBtnText, { color: colors.primary }]}>Message au Client</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 30 },
    headerRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 10 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
    trackingBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, alignSelf: 'flex-start', marginTop: 15, marginLeft: 52 },
    trackingCode: { color: '#fff', fontSize: 13, fontWeight: '700', letterSpacing: 1 },
    content: { padding: 20, paddingBottom: 40 },
    section: { marginBottom: 20, padding: 16 },
    sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12, marginLeft: 4, opacity: 0.8 },
    statusRow: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    statusIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    infoRow: { flexDirection: 'row', alignItems: 'center' },
    iconBox: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    callBtn: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginLeft: 10 },
    divider: { height: 1, marginVertical: 15, opacity: 0.3 },
    packageGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    packageItem: { flex: 1 },
    featuresRow: { flexDirection: 'row', gap: 10, marginTop: 15 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
    tagText: { fontSize: 10, fontWeight: '800' },
    routeRow: { flexDirection: 'row', gap: 15 },
    routeIcons: { alignItems: 'center', paddingVertical: 5 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    routeLine: { width: 2, flex: 1, marginVertical: 4 },
    routeText: { flex: 1 },
    actions: { gap: 12, marginTop: 10 },
    chatBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 50, borderRadius: 14, borderWidth: 1.5 },
    chatBtnText: { fontWeight: '700' },
});
