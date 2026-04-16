import React, { useEffect, useState } from 'react';
import {
    View, StyleSheet, Text, TouchableOpacity,
    Image, RefreshControl, ScrollView, Animated
} from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../services/api';
import { FilterModal, GlassCard, LegalFooter } from '../../components';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/useAuthStore';
import { useDeliveryStore } from '../../store/useDeliveryStore';

export const ClientHome = ({ navigation }: any) => {
    const [voyages, setVoyages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filterVisible, setFilterVisible] = useState(false);
    const [scrollY] = useState(new Animated.Value(0));

    const theme = useTheme();
    const { colors } = theme;
    const { user } = useAuthStore();
    const { deliveries, setDeliveries } = useDeliveryStore();

    const clientDeliveries = deliveries.filter(d => d.client_id === user?.id || d.clientId === user?.id);
    const activeCount = clientDeliveries.filter(d => d.status !== 'Delivered' && d.status !== 'Cancelled').length;

    useEffect(() => { 
        loadData(); 
        fetchDeliveries();

        const interval = setInterval(() => {
            if (activeCount > 0) {
                fetchDeliveries();
            }
        }, 15000);

        return () => clearInterval(interval);
    }, [activeCount]);

    const fetchDeliveries = async () => {
        try {
            const { data } = await api.get('/deliveries');
            setDeliveries(data);
        } catch (e) {
            console.error('Fetch deliveries err:', e);
        }
    };

    const loadData = async () => {
        setLoading(true);
        try {
            const voyagesRes = await api.get('/voyages?status=upcoming');
            setVoyages(voyagesRes.data);
        } catch (e) {
            console.error(e);
        }
        setLoading(false);
    };

    const handleRefresh = async () => {
        setLoading(true);
        await Promise.all([loadData(), fetchDeliveries()]);
        setLoading(false);
    };

    const greeting = (() => {
        const h = new Date().getHours();
        if (h < 12) return { text: 'Bonjour', icon: 'sun' };
        if (h < 18) return { text: 'Bon après-midi', icon: 'cloud-sun' };
        return { text: 'Bonsoir', icon: 'moon' };
    })();

    const headerHeight = scrollY.interpolate({
        inputRange: [0, 150],
        outputRange: [220, 160],
        extrapolate: 'clamp'
    });

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <Animated.View style={[styles.headerWrap, { height: headerHeight }]}>
                <LinearGradient
                    colors={theme.isDarkMode ? ['#030B1A', '#0F1E35', '#1A2A4A'] : ['#03234c', '#1E40AF', '#2563EB']}
                    start={{ x: 0.1, y: 0 }}
                    end={{ x: 0.9, y: 1 }}
                    style={StyleSheet.absoluteFill}
                >
                    <View style={styles.headerOrb} />
                    <View style={[styles.headerOrb, styles.headerOrbSmall]} />
                    
                    <SafeAreaView edges={['top']} style={{ flex: 1 }}>
                        <View style={styles.headerTop}>
                            <View style={styles.userInfo}>
                                <TouchableOpacity 
                                    onPress={() => navigation.navigate('Profile')}
                                    activeOpacity={0.8}
                                >
                                    {user?.avatar ? (
                                        <Image source={{ uri: user.avatar }} style={styles.avatar} />
                                    ) : (
                                        <LinearGradient colors={[colors.primary, colors.accent]} style={[styles.avatar, styles.avatarPlaceholder]}>
                                            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{user?.name?.[0] || 'C'}</Text>
                                        </LinearGradient>
                                    )}
                                </TouchableOpacity>
                                <View style={{ marginLeft: 12 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Text style={styles.greetingText}>{greeting.text} </Text>
                                        <FontAwesome5 name={greeting.icon} size={12} color="#FBBF24" />
                                    </View>
                                    <Text style={styles.userName}>{user?.name || 'Client'}</Text>
                                </View>
                            </View>
                            <View style={styles.headerActions}>
                                <TouchableOpacity
                                    style={styles.iconBtn}
                                    onPress={() => navigation.navigate('Notifications')}
                                >
                                    <FontAwesome5 name="bell" size={16} color="#fff" />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={styles.iconBtn}
                                    onPress={() => setFilterVisible(true)}
                                >
                                    <FontAwesome5 name="sliders-h" size={16} color="#fff" />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <View style={styles.quickStatsRow}>
                            {[
                                { val: clientDeliveries.length, label: 'Expéditions', color: '#fff' },
                                { val: activeCount, label: 'En cours', color: '#34D399' },
                            ].map((stat, i) => (
                                <View key={stat.label} style={styles.statItem}>
                                    <Text style={styles.statNum}>{stat.val}</Text>
                                    <Text style={styles.statLabel}>{stat.label}</Text>
                                </View>
                            ))}
                        </View>
                    </SafeAreaView>
                </LinearGradient>
            </Animated.View>

            {/* Scrollable Content */}
            <Animated.ScrollView
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: false }
                )}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={handleRefresh} tintColor={colors.primary} />}
            >
                {/* Active Tracking */}
                {activeCount > 0 && (
                    <TouchableOpacity 
                        style={{ marginBottom: 24 }}
                        onPress={() => navigation.navigate('My Demandes')}
                    >
                        <GlassCard glowing style={styles.trackingSummary}>
                            <View style={styles.trackingSummaryLeft}>
                                <View style={[styles.activeIconBox, { backgroundColor: colors.primaryGlow }]}>
                                    <FontAwesome5 name="shipping-fast" size={20} color={colors.primary} />
                                </View>
                                <View style={{ marginLeft: 14 }}>
                                    <Text style={[theme.typography.h4, { color: colors.text }]}>
                                        {activeCount} {activeCount > 1 ? 'Suivis actifs' : 'Suivi actif'}
                                    </Text>
                                    <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>
                                        Touch pour voir les détails
                                    </Text>
                                </View>
                            </View>
                            <FontAwesome5 name="chevron-right" size={12} color={colors.textMuted} />
                        </GlassCard>
                    </TouchableOpacity>
                )}

                {/* Available Voyages */}
                <View style={styles.sectionHeader}>
                    <Text style={[theme.typography.h3, { color: colors.text }]}>Voyages Disponibles</Text>
                </View>

                {voyages.filter(v => !clientDeliveries.some(d => d.voyageId === v.id || d.voyage_id === v.id)).length === 0 ? (
                    <View style={styles.empty}>
                        <FontAwesome5 name="ghost" size={40} color={colors.textMuted} />
                        <Text style={[theme.typography.h4, { color: colors.textSecondary, marginTop: 16 }]}>Aucun voyage disponible</Text>
                    </View>
                ) : (
                    <View style={styles.voyageGrid}>
                        {voyages
                            .filter(v => !clientDeliveries.some(d => d.voyageId === v.id || d.voyage_id === v.id))
                            .map(v => (
                                <TouchableOpacity 
                                    key={v.id} 
                                    onPress={() => navigation.navigate('CreateDelivery', { 
                                        voyageId: v.id, 
                                        transporterId: v.transporter_id,
                                        fromCity: v.from_city,
                                        fromCountry: v.from_country,
                                        toCity: v.to_city,
                                        toCountry: v.to_country
                                    })}
                                    style={styles.voyageItem}
                                >
                                    <GlassCard style={styles.voyageCard}>
                                        <View style={styles.voyageRoute}>
                                            <Text style={[styles.voyageCity, { color: colors.text }]}>{v.from_city}</Text>
                                            <FontAwesome5 name="long-arrow-alt-right" size={12} color={colors.primary} style={{ marginHorizontal: 8 }} />
                                            <Text style={[styles.voyageCity, { color: colors.text }]}>{v.to_city}</Text>
                                        </View>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
                                            Départ: {new Date(v.departure_date).toLocaleDateString()}
                                        </Text>
                                        <View style={styles.voyageFooter}>
                                            <View style={styles.transporterMini}>
                                                <FontAwesome5 name="truck" size={10} color={colors.primary} />
                                                <Text style={[styles.transporterName, { color: colors.textSecondary }]}>{v.transporter_name}</Text>
                                            </View>
                                            <Text style={[styles.voyagePrice, { color: colors.success }]}>{v.price_per_kg}€ /kg</Text>
                                        </View>
                                    </GlassCard>
                                </TouchableOpacity>
                            ))
                        }
                    </View>
                )}
                <LegalFooter />
            </Animated.ScrollView>

            <FilterModal
                visible={filterVisible}
                onClose={() => setFilterVisible(false)}
                onApply={(f: any) => { console.log('Filters:', f); setFilterVisible(false); }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerWrap: { width: '100%', zIndex: 10 },
    headerOrb: {
        position: 'absolute', width: 260, height: 260, borderRadius: 130,
        backgroundColor: 'rgba(255, 255, 255, 0.05)', top: -100, right: -60,
    },
    headerOrbSmall: {
        width: 150, height: 150, top: 80, left: -40,
        backgroundColor: 'rgba(0, 212, 255, 0.04)',
    },
    headerTop: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 20, marginTop: 10,
    },
    userInfo: { flexDirection: 'row', alignItems: 'center' },
    avatar: { width: 44, height: 44, borderRadius: 14, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
    avatarPlaceholder: { alignItems: 'center', justifyContent: 'center' },
    greetingText: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '500' },
    userName: { fontSize: 17, fontWeight: '800', color: '#FFFFFF' },
    headerActions: { flexDirection: 'row', gap: 10 },
    iconBtn: {
        width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    quickStatsRow: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 20 },
    statItem: { alignItems: 'center' },
    statNum: { fontSize: 20, fontWeight: '900', color: '#fff' },
    statLabel: { fontSize: 10, color: 'rgba(255,255,255,0.5)', fontWeight: '700', textTransform: 'uppercase' },
    scrollContent: { padding: 20, paddingBottom: 100 },
    trackingSummary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
    trackingSummaryLeft: { flexDirection: 'row', alignItems: 'center' },
    activeIconBox: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    sectionHeader: { marginBottom: 16 },
    voyageGrid: { gap: 14 },
    voyageItem: { width: '100%' },
    voyageCard: { padding: 16 },
    voyageRoute: { flexDirection: 'row', alignItems: 'center' },
    voyageCity: { fontSize: 15, fontWeight: '700' },
    voyageFooter: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginTop: 12, borderTopWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.1)', paddingTop: 8,
    },
    transporterMini: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    transporterName: { fontSize: 11, fontWeight: '600' },
    voyagePrice: { fontSize: 12, fontWeight: '800' },
    empty: { alignItems: 'center', justifyContent: 'center', padding: 40, marginTop: 20 },
});
