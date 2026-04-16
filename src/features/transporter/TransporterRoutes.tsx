import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, LegalFooter } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useVoyageStore } from '../../store/useVoyageStore';
import { useTheme } from '../../theme';
import api from '../../services/api';

export const TransporterRoutes = ({ navigation }: any) => {
    const { deliveries } = useDeliveryStore();
    const { user } = useAuthStore();
    const { voyages, setVoyages } = useVoyageStore();
    const theme = useTheme();
    const { colors } = theme;

    const [loading, setLoading] = useState(true);

    const loadVoyages = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/voyages');
            const mapped = data.map((v: any) => ({
                id: v.id,
                fromCountry: v.from_country,
                fromCity: v.from_city,
                toCountry: v.to_country,
                toCity: v.to_city,
                departureDate: v.departure_date,
                arrivalDate: v.estimated_arrival,
                pricePerKg: v.price_per_kg,
                status: v.status,
            }));
            setVoyages(mapped);
        } catch (e) {
            console.error('Fetch voyages err:', e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadVoyages();
    }, []);

    const handleDelete = async (id: string) => {
        Alert.alert(
            "Annuler le voyage",
            "Êtes-vous sûr de vouloir annuler ce voyage ?",
            [
                { text: "Non" },
                { 
                    text: "Oui, annuler", 
                    onPress: async () => {
                        try {
                            await api.delete(`/voyages/${id}`);
                            loadVoyages();
                        } catch (e) {
                            Alert.alert("Erreur", "Impossible d'annuler le voyage");
                        }
                    } 
                }
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#16083A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <View>
                            <Text style={styles.title}>Mes Routes</Text>
                            <Text style={styles.subtitle}>{voyages.length} voyages planifiés</Text>
                        </View>
                        <TouchableOpacity
                            style={[styles.addButton, { backgroundColor: 'rgba(255,255,255,0.2)' }]}
                            onPress={() => navigation.navigate('AddVoyage')}
                        >
                            <FontAwesome5 name="plus" size={16} color="#fff" />
                            <Text style={styles.addButtonText}>Nouveau</Text>
                        </TouchableOpacity>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {loading ? (
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
                ) : (
                    <>
                        {voyages.length === 0 && (
                            <View style={styles.empty}>
                                <FontAwesome5 name="route" size={50} color={colors.border} />
                                <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 16 }]}>
                                    Aucun voyage planifié
                                </Text>
                            </View>
                        )}

                        {voyages.map(v => (
                            <GlassCard key={v.id} style={{ marginBottom: 20 }}>
                                <View style={styles.routeHeader}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={[theme.typography.h3, { color: colors.text }]}>
                                            {v.fromCity} → {v.toCity}
                                        </Text>
                                        <Text style={[theme.typography.caption, { color: colors.textMuted }]}>
                                            {v.fromCountry} to {v.toCountry}
                                        </Text>
                                    </View>
                                    <View style={{ flexDirection: 'row', gap: 10 }}>
                                        <TouchableOpacity 
                                            onPress={() => navigation.navigate('AddVoyage', { voyageId: v.id })}
                                            style={[styles.smallBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                                        >
                                            <FontAwesome5 name="edit" size={12} color={colors.primary} />
                                        </TouchableOpacity>
                                        <TouchableOpacity 
                                            onPress={() => handleDelete(v.id)}
                                            style={[styles.smallBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                                        >
                                            <FontAwesome5 name="trash" size={12} color={colors.danger} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <View style={styles.routeDetails}>
                                    <View style={styles.detailItem}>
                                        <FontAwesome5 name="calendar-alt" size={12} color={colors.primary} />
                                        <Text style={styles.detailText}>{new Date(v.departureDate).toLocaleDateString()}</Text>
                                    </View>
                                    <View style={styles.detailItem}>
                                        <FontAwesome5 name="euro-sign" size={12} color={colors.success} />
                                        <Text style={styles.detailText}>{v.pricePerKg}€/kg</Text>
                                    </View>
                                    <View style={[styles.statusMiniBadge, { backgroundColor: v.status === 'cancelled' ? colors.danger + '20' : colors.success + '20' }]}>
                                        <Text style={{ color: v.status === 'cancelled' ? colors.danger : colors.success, fontSize: 10, fontWeight: '700' }}>
                                            {v.status.toUpperCase()}
                                        </Text>
                                    </View>
                                </View>

                                {/* Applications for this voyage */}
                                {deliveries.filter(d => d.voyage_id === v.id || d.voyageId === v.id).length > 0 && (
                                    <View style={[styles.appsSection, { borderTopColor: colors.border }]}>
                                        <Text style={[theme.typography.caption, { color: colors.primary, fontWeight: '700', marginBottom: 10 }]}>
                                            DEMANDES CLIENTS
                                        </Text>
                                        {deliveries.filter(d => d.voyage_id === v.id || d.voyageId === v.id).map(d => (
                                            <TouchableOpacity 
                                                key={d.id} 
                                                style={[styles.appItem, { backgroundColor: colors.background + '50', borderColor: colors.border }]}
                                                onPress={() => navigation.navigate('DeliveryDetails', { deliveryId: d.id })}
                                            >
                                                <View style={{ flex: 1 }}>
                                                    <Text style={[theme.typography.bodySmall, { color: colors.text, fontWeight: '600' }]}>
                                                        {d.clientName || 'Client'} • {d.weight}
                                                    </Text>
                                                    <Text style={[theme.typography.caption, { color: colors.textMuted }]}>
                                                        {d.status === 'Pending' ? 'En attente' : d.status}
                                                    </Text>
                                                </View>
                                                <FontAwesome5 name="chevron-right" size={10} color={colors.textMuted} />
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </GlassCard>
                        ))}
                    </>
                )}
                <LegalFooter />
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    addButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    addButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 6
    },
    title: { fontSize: 22, fontWeight: '800', color: '#fff', paddingTop: 8 },
    subtitle: { fontSize: 13, color: 'rgba(255,255,255,0.6)', marginTop: 4 },
    content: { padding: 16, paddingBottom: 100 },
    empty: { alignItems: 'center', padding: 40 },
    routeHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 },
    smallBtn: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
    routeDetails: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 16 },
    detailItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    detailText: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },
    statusMiniBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
    appsSection: { borderTopWidth: 1, paddingTop: 16 },
    appItem: { flexDirection: 'row', alignItems: 'center', padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 8 },
});
