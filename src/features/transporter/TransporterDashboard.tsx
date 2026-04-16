import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Image, Animated, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, ShipmentCard, GlowingButton, LegalFooter } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { useTheme } from '../../theme';

export const TransporterDashboard = ({ navigation }: any) => {
    const { deliveries, setDeliveries, updateStatus } = useDeliveryStore();
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;
    const [refreshing, setRefreshing] = useState(false);
    const [stats, setStats] = useState<any>(null);
    const [ignoredIds, setIgnoredIds] = useState<string[]>([]);
    const [trajectories, setTrajectories] = useState<any[]>([]);
    const [scrollY] = useState(new Animated.Value(0));

    useEffect(() => {
        loadData();
    }, [user?.id]);

    const loadData = async () => {
        if (!user?.id) return;
        
        try {
            const [statsRes, deliveriesRes, trajectoriesRes] = await Promise.all([
                api.get(`/transporters/${user.id}/stats`),
                api.get('/deliveries'),
                api.get(`/transporters/${user.id}/trajectories`)
            ]);
            
            setTrajectories(trajectoriesRes.data.filter((t: any) => t.status === 'approved'));
            
            setStats({
                totalEarnings: statsRes.data.earnings,
                deliveriesCompleted: statsRes.data.total_deliveries,
                activeDeliveries: statsRes.data.active_deliveries,
                rating: statsRes.data.rating,
                citiesVisited: statsRes.data.cities_visited,
                nextTripIn: statsRes.data.next_trip_details ? 
                    new Date(statsRes.data.next_trip_details.departure_date).toLocaleDateString() : 'N/A'
            });

            // Standardize and set deliveries
            setDeliveries(deliveriesRes.data.map((d: any) => ({
                id: d.id,
                clientId: d.client_id,
                transporterId: d.transporter_id,
                status: d.status,
                pickupStatus: d.pickup_status,
                from: d.origin,
                to: d.destination,
                price: d.price,
                packageType: d.package_type,
                weight: d.weight,
                trackingCode: d.tracking_code,
                clientName: d.clientName,
                urgent: d.is_urgent === 1,
                date: new Date(d.created_at).toLocaleDateString(),
                pickupAddress: d.pickup_address,
                pickupPhone: d.pickup_phone
            })));

        } catch (err) {
            console.log('Err loading transporter dashboard:', err);
        }
    };

    const isMatchingTrajectory = (d: any) => {
        // If it's a direct booking (transporterId === user.id), always show it
        if (d.transporterId === user?.id) return true;
        if (trajectories.length === 0) return false;

        return trajectories.some(t => {
            const matchHome = d.from.toLowerCase().includes(t.from_city.toLowerCase()) && 
                             d.to.toLowerCase().includes(t.to_city.toLowerCase());
            const matchReturn = d.from.toLowerCase().includes(t.to_city.toLowerCase()) && 
                              d.to.toLowerCase().includes(t.from_city.toLowerCase());
            return matchHome || matchReturn;
        });
    };

    const myDeliveries = deliveries.filter(d => d.transporterId === user?.id);
    const pendingRequests = deliveries.filter(d => 
        (d.transporterId === null || d.transporterId === user?.id) && 
        d.status === 'Pending' && 
        !ignoredIds.includes(d.id)
    );
    const pendingPickups = deliveries.filter(d => d.transporterId === user?.id && d.status === 'Accepted' && d.pickupStatus === 'pending');

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };

    const handleAccept = (itemId: string) => {
        api.patch(`/deliveries/${itemId}/status`, { status: "Accepted" })
            .then(() => {
                Alert.alert('✅ Accepté', 'Vous avez accepté cette livraison. Elle est maintenant dans vos ramassages.');
                loadData();
            })
            .catch(e => {
                Alert.alert('Erreur', e.response?.data?.error || 'Une erreur est survenue');
                console.log('Accept err:', e);
            });
    };

    const handleReject = (itemId: string) => {
        api.patch(`/deliveries/${itemId}/status`, { status: "Cancelled" })
            .then(() => {
                Alert.alert('❌ Refusé', 'La demande a été annulée.');
                loadData();
            })
            .catch(e => {
                Alert.alert('Erreur', 'Impossible de refuser la demande');
            });
    };

    const handleIgnore = (itemId: string) => {
        setIgnoredIds([...ignoredIds, itemId]);
    };

    const headerHeight = scrollY.interpolate({
        inputRange: [0, 100],
        outputRange: [240, 180],
        extrapolate: 'clamp',
    });

    const isPending = user?.status === 'pending';

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Animated.View style={[styles.headerWrap, { height: headerHeight }]}>
                <LinearGradient
                    colors={theme.isDarkMode ? ['#030B1A', '#16083A', '#1A1040'] : ['#4C1D95', '#7C3AED', '#8B5CF6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                >
                    <View style={styles.headerOrb} />
                    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
                        <View style={styles.headerTop}>
                            <View style={styles.userRow}>
                                {user?.avatar ? (
                                    <Image source={{ uri: user.avatar }} style={styles.avatar} />
                                ) : (
                                    <View style={[styles.avatar, { backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' }]}>
                                        <FontAwesome5 name="user" size={18} color="#fff" />
                                    </View>
                                )}
                                <View>
                                    <Text style={styles.greet}>Plateforme Transporteur</Text>
                                    <Text style={styles.name}>{user?.name || 'Transporteur'}</Text>
                                </View>
                            </View>
                            <TouchableOpacity style={styles.notifBtn}>
                                <FontAwesome5 name="bell" size={15} color="#fff" />
                                {pendingRequests.length > 0 && <View style={styles.notifBadge} />}
                            </TouchableOpacity>
                        </View>

                        {isPending && (
                            <View style={styles.pendingBanner}>
                                <FontAwesome5 name="shield-alt" size={12} color="#FCD34D" />
                                <Text style={styles.pendingText}>Dossier en attente de vérification</Text>
                            </View>
                        )}

                        <View style={styles.statsRow}>
                            {[
                                { val: stats?.totalEarnings ? `€${stats.totalEarnings}` : '€0', label: 'Revenus' },
                                { val: stats?.deliveriesCompleted ?? 0, label: 'Livrés' },
                                { val: stats?.rating ? `${stats.rating}★` : '—', label: 'Note' },
                                { val: stats?.activeDeliveries ?? 0, label: 'En cours' },
                            ].map(({ val, label }) => (
                                <View key={label} style={styles.stat}>
                                    <Text style={styles.statVal}>{val}</Text>
                                    <Text style={styles.statLabel}>{label}</Text>
                                </View>
                            ))}
                        </View>
                    </SafeAreaView>
                </LinearGradient>
            </Animated.View>

            <Animated.ScrollView
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >
                {/* Action Shortcuts */}
                <View style={styles.shortcutRow}>
                    <TouchableOpacity
                        style={[styles.shortcutBtn, { backgroundColor: colors.primaryGlow, borderColor: colors.primary + '20', borderWidth: 1 }]}
                        onPress={() => navigation.navigate('Ramassages')}
                    >
                        <View style={[styles.shortcutIcon, { backgroundColor: colors.primary }]}>
                            <FontAwesome5 name="box-open" size={18} color="#fff" />
                            {pendingPickups.length > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>{pendingPickups.length}</Text>
                                </View>
                            )}
                        </View>
                        <Text style={[styles.shortcutLabel, { color: colors.text }]} numberOfLines={1}>Ramassages</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.shortcutBtn, { backgroundColor: colors.success + '15', borderColor: colors.success + '18', borderWidth: 1 }]}
                        onPress={() => navigation.navigate('My Routes', { screen: 'AddVoyage' })}
                    >
                        <View style={[styles.shortcutIcon, { backgroundColor: colors.success }]}>
                            <FontAwesome5 name="plus" size={18} color="#fff" />
                        </View>
                        <Text style={[styles.shortcutLabel, { color: colors.text }]} numberOfLines={1}>Voyage</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.shortcutBtn, { backgroundColor: colors.warning + '15', borderColor: colors.warning + '18', borderWidth: 1 }]}
                        onPress={() => navigation.navigate('My Routes', { screen: 'Trajectories' })}
                    >
                        <View style={[styles.shortcutIcon, { backgroundColor: colors.warning }]}>
                            <FontAwesome5 name="route" size={18} color="#fff" />
                        </View>
                        <Text style={[styles.shortcutLabel, { color: colors.text }]} numberOfLines={1}>Mes Trajets</Text>
                    </TouchableOpacity>
                </View>

                {/* Marketplace / Job Feed */}
                <View style={styles.sectionHeader}>
                    <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                    <Text style={[theme.typography.h3, { color: colors.text }]}>Offres Disponibles</Text>
                    <View style={styles.liveIndicator}>
                        <View style={styles.livePulse} />
                        <Text style={styles.liveLabel}>LIVE FEED</Text>
                    </View>
                </View>

                {pendingRequests.length === 0 ? (
                    <GlassCard style={styles.emptyCard}>
                        <FontAwesome5 name="satellite-dish" size={24} color={colors.textMuted} />
                        <Text style={[theme.typography.bodySmall, { color: colors.textMuted, marginTop: 10 }]}>Recherche de nouvelles demandes...</Text>
                    </GlassCard>
                ) : (
                    pendingRequests.map(item => {
                        const isMatch = isMatchingTrajectory(item);
                        return (
                            <View key={item.id} style={[styles.jobItem, !isMatch && { opacity: 0.7 }]}>
                                <ShipmentCard 
                                    delivery={item} 
                                    onPress={() => navigation.navigate('My Routes', { screen: 'DeliveryDetails', params: { deliveryId: item.id } })} 
                                />
                                <View style={styles.jobActions}>
                                    <TouchableOpacity 
                                        style={[styles.jobBtn, styles.passBtn, { borderColor: colors.danger + '40' }]}
                                        onPress={() => item.transporterId === user?.id ? handleReject(item.id) : handleIgnore(item.id)}
                                    >
                                        <Text style={[styles.jobBtnText, { color: colors.danger }]}>
                                            {item.transporterId === user?.id ? 'Refuser' : 'Passer'}
                                        </Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity 
                                        style={[
                                            styles.jobBtn, 
                                            styles.acceptBtn, 
                                            { backgroundColor: isMatch ? colors.primary : colors.textMuted }
                                        ]}
                                        onPress={() => isMatch ? handleAccept(item.id) : Alert.alert('Hors Trajet', 'Vous ne pouvez accepter que les offres sur vos trajets approuvés.')}
                                    >
                                        <Text style={[styles.jobBtnText, { color: '#fff' }]}>
                                            {isMatch ? `Accepter (€${item.price || item.weight})` : 'Mode Lecture'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        );
                    })
                )}

                {/* Activity Section */}
                <View style={[styles.sectionHeader, { marginTop: 24 }]}>
                    <View style={[styles.dot, { backgroundColor: colors.success }]} />
                    <Text style={[theme.typography.h3, { color: colors.text }]}>Mes Missions ACTIVES</Text>
                </View>

                {myDeliveries.filter(d => d.status !== 'Delivered').map(d => (
                    <View key={d.id} style={{ marginBottom: 12 }}>
                        <ShipmentCard 
                            delivery={d} 
                            onPress={() => navigation.navigate('My Routes', { screen: 'DeliveryDetails', params: { deliveryId: d.id } })} 
                        />
                        <View style={{ flexDirection: 'row', gap: 10, marginTop: -12, marginBottom: 16 }}>
                            <TouchableOpacity 
                                style={[styles.miniAction, { backgroundColor: colors.surface, borderColor: colors.primary }]}
                                onPress={() => navigation.navigate('My Routes', { screen: 'Chat', params: { deliveryId: d.id, recipientId: d.clientId || d.client_id } })}
                            >
                                <FontAwesome5 name="comment-alt" size={10} color={colors.primary} />
                                <Text style={[styles.miniActionText, { color: colors.primary }]}>CHATER</Text>
                            </TouchableOpacity>

                            {d.pickupStatus === 'pending' && (
                                <TouchableOpacity 
                                    style={[styles.miniAction, { backgroundColor: colors.warning + '15', borderColor: colors.warning + '40' }]}
                                    onPress={() => navigation.navigate('Ramassages')}
                                >
                                    <FontAwesome5 name="truck-pickup" size={10} color={colors.warning} />
                                    <Text style={[styles.miniActionText, { color: colors.warning }]}>RAMASSAGE</Text>
                                </TouchableOpacity>
                            )}

                            {d.status === 'In Transit' && (
                                <TouchableOpacity 
                                    style={[styles.miniAction, { backgroundColor: colors.primary + '15', borderColor: colors.primary + '40' }]}
                                    onPress={() => {}}
                                >
                                    <FontAwesome5 name="shipping-fast" size={10} color={colors.primary} />
                                    <Text style={[styles.miniActionText, { color: colors.primary }]}>EN ROUTE</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                ))}

                {myDeliveries.filter(d => d.status !== 'Delivered').length === 0 && (
                    <View style={styles.empty}>
                        <FontAwesome5 name="check-circle" size={32} color={colors.success} style={{ opacity: 0.5 }} />
                        <Text style={[theme.typography.bodySmall, { color: colors.textMuted, marginTop: 10 }]}>Aucune mission active</Text>
                    </View>
                )}
                <LegalFooter />
            </Animated.ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerWrap: { width: '100%', zIndex: 10 },
    headerOrb: { position: 'absolute', width: 220, height: 220, borderRadius: 110, backgroundColor: 'rgba(255,255,255,0.05)', top: -80, right: -50 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, marginBottom: 16 },
    userRow: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 44, height: 44, borderRadius: 14, marginRight: 12, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
    greet: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },
    name: { fontSize: 17, fontWeight: '800', color: '#fff' },
    notifBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
    notifBadge: { position: 'absolute', top: 10, right: 10, width: 8, height: 8, borderRadius: 4, backgroundColor: '#F43F5E', borderWidth: 2, borderColor: '#4C1D95' },
    pendingBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(245, 158, 11, 0.2)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, marginBottom: 12, marginHorizontal: 20, alignSelf: 'flex-start' },
    pendingText: { color: '#FCD34D', fontSize: 11, marginLeft: 6, fontWeight: '700' },
    statsRow: { flexDirection: 'row', paddingHorizontal: 10, marginBottom: 10 },
    stat: { flex: 1, alignItems: 'center' },
    statVal: { fontSize: 18, fontWeight: '900', color: '#fff' },
    statLabel: { fontSize: 9, color: 'rgba(255,255,255,0.5)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.5, fontWeight: '700' },
    content: { padding: 16, paddingBottom: 100 },
    shortcutRow: { flexDirection: 'row', gap: 12, marginBottom: 24, marginTop: 10 },
    shortcutBtn: { flex: 1, padding: 12, borderRadius: 18, alignItems: 'center' },
    shortcutIcon: { width: 44, height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    shortcutLabel: { fontSize: 13, fontWeight: '800' },
    badge: { position: 'absolute', top: -4, right: -4, backgroundColor: '#EF4444', minWidth: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
    badgeText: { color: '#fff', fontSize: 10, fontWeight: '900' },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 },
    dot: { width: 4, height: 16, borderRadius: 2 },
    liveIndicator: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(34, 211, 238, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, marginLeft: 'auto' },
    livePulse: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22D3EE', marginRight: 6 },
    liveLabel: { fontSize: 9, fontWeight: '800', color: '#22D3EE' },
    emptyCard: { alignItems: 'center', padding: 30, backgroundColor: 'rgba(255,255,255,0.02)' },
    jobItem: { marginBottom: 16 },
    jobActions: { flexDirection: 'row', gap: 10, marginTop: -8, paddingHorizontal: 10 },
    jobBtn: { flex: 1, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    passBtn: { borderWidth: 1, backgroundColor: 'transparent' },
    acceptBtn: { shadowColor: '#00D4FF', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 4 },
    jobBtnText: { fontSize: 14, fontWeight: '800' },
    activityOverlay: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 6, marginTop: -16, marginBottom: 12, borderRadius: 10, gap: 8 },
    pickupAction: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, marginTop: -16, marginBottom: 12, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: 'rgba(245, 158, 11, 0.3)' },
    activityText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
    miniAction: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        gap: 6,
    },
    miniActionText: {
        fontSize: 10,
        fontWeight: '900',
    },
    empty: { alignItems: 'center', padding: 30 },
});
