import React, { useEffect, useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton, RatingStars, PriceTag, RouteBadge } from '../../components';
import api from '../../services/api';
import { useTheme } from '../../theme';

export const TransporterDetail = ({ route, navigation }: any) => {
    const { transporterId } = route.params;
    const [transporter, setTransporter] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const theme = useTheme();
    const { colors } = theme;

    const [voyages, setVoyages] = useState<any[]>([]);

    useEffect(() => {
        loadTransporter();
        loadVoyages();
    }, [transporterId]);

    const loadTransporter = async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/transporters/${transporterId}`);
            setTransporter({
                id: data.id,
                name: data.name,
                rating: parseFloat(data.rating),
                deliveries: data.total_deliveries,
                vehicle: data.vehicle,
                avatar: data.avatar || 'https://randomuser.me/api/portraits/men/32.jpg',
                routes: data.countries || ['Maroc', 'France'],
                verified: data.verified === 1,
                minPricePerKg: data.min_price_per_kg
            });
        } catch(error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const loadVoyages = async () => {
        try {
            const { data } = await api.get('/voyages');
            // Filter to only those of this transporter
            const tVoyages = data.filter((v: any) => v.transporter_id === transporterId);
            setVoyages(tVoyages);
        } catch(error) {
            console.error(error);
        }
    };

    const applyToVoyage = (voyageId: string) => {
        // Send client to delivery creation specific to this voyage
        navigation.navigate('ClientCreateDelivery', { 
            transporterId, 
            voyageId 
        });
    };

    if (loading || !transporter) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Text style={{ color: colors.textSecondary }}>Chargement...</Text>
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Profile Header */}
                <LinearGradient
                    colors={theme.isDarkMode ? ['#030B1A', '#1E40AF'] : ['#03234c', '#2563EB']}
                    style={styles.header}
                >
                    <SafeAreaView edges={['top']}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>

                        <View style={styles.profileInfo}>
                            <View style={styles.avatarContainer}>
                                <Image source={{ uri: transporter.avatar }} style={styles.avatar} />
                                <View style={styles.onlineBadge} />
                            </View>
                            <Text style={styles.name}>{transporter.name}</Text>
                            <View style={styles.ratingRow}>
                                <RatingStars rating={transporter.rating} size={14} />
                                <Text style={styles.ratingText}>({transporter.deliveries} livraisons)</Text>
                            </View>
                            <View style={[styles.badge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                                <FontAwesome5 name="medal" size={10} color="#FBBF24" />
                                <Text style={styles.badgeText}>Transporteur Vérifié</Text>
                            </View>
                        </View>
                    </SafeAreaView>
                </LinearGradient>

                <View style={styles.content}>
                    {/* Stats */}
                    <View style={styles.statsGrid}>
                        <GlassCard style={styles.statCard}>
                            <Text style={[theme.typography.h4, { color: colors.primary }]}>{transporter.rating}</Text>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Note</Text>
                        </GlassCard>
                        <GlassCard style={styles.statCard}>
                            <Text style={[theme.typography.h4, { color: colors.primary }]}>{transporter.deliveries}</Text>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Expédiés</Text>
                        </GlassCard>
                        <GlassCard style={styles.statCard}>
                            <FontAwesome5 name="shield-alt" size={16} color={colors.success} />
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>Assuré</Text>
                        </GlassCard>
                    </View>

                    {/* Vehicle */}
                    <GlassCard style={styles.section}>
                        <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 12 }]}>Véhicule</Text>
                        <View style={styles.vehicleRow}>
                            <View style={[styles.vehicleIcon, { backgroundColor: colors.primary + '15' }]}>
                                <FontAwesome5 name="truck" size={20} color={colors.primary} />
                            </View>
                            <View>
                                <Text style={[theme.typography.subtitle, { color: colors.text }]}>{transporter.vehicle || 'Camion type Sprinter'}</Text>
                                <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Capacité max: 3.5 Tonnes</Text>
                            </View>
                        </View>
                    </GlassCard>

                    {/* Routes */}
                    <GlassCard style={styles.section}>
                        <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 12 }]}>Routes Habituelles</Text>
                        <View style={styles.routesList}>
                            {transporter.routes.map((route: string, index: number) => (
                                <RouteBadge key={index} route={route} />
                            ))}
                        </View>
                    </GlassCard>

                    {/* Description */}
                    <GlassCard style={styles.section}>
                        <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 8 }]}>À propos</Text>
                        <Text style={[theme.typography.body, { color: colors.textSecondary, lineHeight: 22 }]}>
                            {transporter.bio || "Professionnel du transport international avec plus de 5 ans d'expérience. Sécurité et ponctualité garanties."}
                        </Text>
                    </GlassCard>

                    {/* Upcoming Voyages Selection */}
                    <GlassCard style={styles.section}>
                        <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 12 }]}>Voyages Planifiés</Text>
                        
                        {voyages.length === 0 ? (
                            <Text style={[theme.typography.body, { color: colors.textMuted }]}>Aucun voyage planifié pour le moment.</Text>
                        ) : (
                            voyages.map((v) => (
                                <View key={v.id} style={styles.voyageCard}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[theme.typography.h4, { color: colors.text }]}>{v.from_city} → {v.to_city}</Text>
                                        <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>Départ: {new Date(v.departure_date).toLocaleDateString()}</Text>
                                        {v.price_per_kg && (
                                           <Text style={[theme.typography.caption, { color: colors.primary, marginTop: 4, fontWeight: 'bold' }]}>
                                               {v.price_per_kg}€ / kg
                                           </Text>
                                        )}
                                    </View>
                                    <GlowingButton 
                                        title="Postuler" 
                                        size="sm"
                                        onPress={() => applyToVoyage(v.id)} 
                                    />
                                </View>
                            ))
                        )}
                    </GlassCard>

                    {/* Actions */}
                    <View style={styles.footer}>
                        <View style={styles.priceSection}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary }]}>À partir de</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <PriceTag price={transporter.minPricePerKg || 45} />
                                <Text style={[theme.typography.caption, { color: colors.textMuted, marginLeft: 4 }]}>/ kg</Text>
                            </View>
                        </View>
                        <View style={{ flex: 1, marginLeft: 20 }}>
                            <GlowingButton
                                title="Contacter"
                                onPress={() => navigation.navigate('Chat', { recipientId: transporter.id, name: transporter.name })}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        paddingBottom: 30,
        paddingHorizontal: 20,
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
    },
    profileInfo: {
        alignItems: 'center',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 12,
    },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        borderWidth: 4,
        borderColor: 'rgba(255,255,255,0.3)',
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: '#10B981',
        borderWidth: 3,
        borderColor: '#fff',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 6,
    },
    ratingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    ratingText: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
        marginLeft: 8,
    },
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        gap: 6,
    },
    badgeText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    content: {
        padding: 20,
        marginTop: -20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 14,
    },
    section: {
        marginBottom: 16,
    },
    vehicleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    vehicleIcon: {
        width: 48,
        height: 48,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    routesList: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingTop: 10,
        paddingBottom: 30,
    },
    voyageCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.05)',
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    priceSection: {
        alignItems: 'flex-start',
    },
});
