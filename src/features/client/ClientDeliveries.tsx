import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, FlatList, ScrollView, TouchableOpacity, Alert, RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import api from '../../services/api';
import { ShipmentCard, LegalFooter } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';

const TABS = ['Tous', 'En cours', 'Livré', 'En attente'];
const TAB_STATUS_MAP: Record<string, string[]> = {
    'Tous': [],
    'En cours': ['In Transit', 'Accepted'],
    'Livré': ['Delivered'],
    'En attente': ['Pending'],
};

export const ClientDeliveries = ({ navigation }: any) => {
    const { deliveries, setDeliveries, removeDelivery } = useDeliveryStore();
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;
    const [activeTab, setActiveTab] = useState('Tous');
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchDeliveries();
    }, []);

    const fetchDeliveries = async () => {
        try {
            const { data } = await api.get('/deliveries');
            // Standardize format to camelCase for the store
            const mapped = data.map((d: any) => ({
                id: d.id,
                clientId: d.client_id,
                transporterId: d.transporter_id,
                status: d.status,
                from: d.origin,
                to: d.destination,
                weight: d.weight,
                packageType: d.package_type,
                trackingCode: d.tracking_code,
                urgent: d.is_urgent === 1,
                date: new Date(d.created_at).toLocaleDateString(),
                pickupStatus: d.pickup_status,
                transporterName: d.transporterName,
                voyageId: d.voyage_id
            }));
            setDeliveries(mapped);
        } catch (e) {
            console.error('Fetch deliveries err:', e);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchDeliveries();
        setRefreshing(false);
    };

    const myDeliveries = deliveries.filter((d: any) => d.clientId === user?.id || d.client_id === user?.id);
    const statusFilter = TAB_STATUS_MAP[activeTab];
    const filtered = statusFilter.length > 0
        ? myDeliveries.filter(d => statusFilter.includes(d.status))
        : myDeliveries;

    const handleDelete = (id: string) => {
        Alert.alert(
            'Supprimer la demande',
            'Êtes-vous sûr de vouloir supprimer cette demande ?',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Supprimer',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await api.delete(`/deliveries/${id}`);
                            removeDelivery(id);
                        } catch (e: any) {
                            Alert.alert('Erreur', e.response?.data?.error || 'Impossible de supprimer');
                        }
                    }
                }
            ]
        );
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F1E35'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerContent}>
                        <View>
                            <Text style={styles.headerTitle}>Mes Demandes</Text>
                            <Text style={styles.headerSub}>{myDeliveries.length} demandes au total</Text>
                        </View>
                        <TouchableOpacity
                            style={styles.newBtn}
                            onPress={() => navigation.navigate('Publier Demande')}
                        >
                            <FontAwesome5 name="plus" size={14} color="#fff" />
                        </TouchableOpacity>
                    </View>

                    {/* Tab bar */}
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
                        {TABS.map(tab => (
                            <TouchableOpacity
                                key={tab}
                                style={[
                                    styles.tab,
                                    activeTab === tab && styles.tabActive
                                ]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Text style={[
                                    styles.tabText,
                                    { color: activeTab === tab ? '#fff' : 'rgba(255,255,255,0.55)' }
                                ]}>
                                    {tab}
                                </Text>
                                {activeTab === tab && (
                                    <View style={styles.tabDot} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>

            {/* List */}
            <FlatList
                data={filtered}
                keyExtractor={item => item.id}
                renderItem={({ item }) => (
                    <View style={styles.itemContainer}>
                        <ShipmentCard
                            delivery={item}
                            onPress={() => navigation.navigate('DeliveryDetails', { deliveryId: item.id })}
                        />
                        <View style={styles.actions}>
                            {item.status === 'Pending' && (
                                <TouchableOpacity 
                                    style={[styles.actionBtn, { borderColor: colors.danger + '40' }]} 
                                    onPress={() => handleDelete(item.id)}
                                >
                                    <FontAwesome5 name="trash-alt" size={12} color={colors.danger} />
                                    <Text style={[styles.actionText, { color: colors.danger }]}>Supprimer</Text>
                                </TouchableOpacity>
                            )}
                            {(item.status === 'Accepted' || item.status === 'In Transit') && (
                                <TouchableOpacity 
                                    style={[styles.actionBtn, { backgroundColor: colors.primary, borderColor: colors.primary }]} 
                                    onPress={() => navigation.navigate('My Demandes', { screen: 'Chat', params: { deliveryId: item.id, recipientId: item.transporterId || item.transporter_id } })}
                                >
                                    <FontAwesome5 name="comment-alt" size={12} color="#fff" />
                                    <Text style={[styles.actionText, { color: '#fff' }]}>Discuter</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                )}
                contentContainerStyle={styles.list}
                ListFooterComponent={<LegalFooter />}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl 
                        refreshing={refreshing} 
                        onRefresh={handleRefresh} 
                        tintColor={colors.primary} 
                    />
                }
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <FontAwesome5 name="box-open" size={48} color={colors.border} />
                        <Text style={[theme.typography.h3, { color: colors.textMuted, marginTop: 16 }]}>
                            Aucune demande
                        </Text>
                        <Text style={[theme.typography.body, { color: colors.textMuted, marginTop: 4, textAlign: 'center' }]}>
                            Publiez votre première demande de voyage maintenant
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        paddingHorizontal: 20,
        paddingBottom: 16,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 8,
        marginBottom: 16,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: -0.4,
    },
    headerSub: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.6)',
        marginTop: 2,
    },
    newBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabs: { gap: 6, paddingRight: 8 },
    tab: {
        paddingHorizontal: 16,
        paddingVertical: 7,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
    },
    tabActive: {
        backgroundColor: 'rgba(255,255,255,0.25)',
    },
    tabText: {
        fontSize: 13,
        fontWeight: '600',
    },
    tabDot: {
        position: 'absolute',
        bottom: -2,
        width: 4,
        height: 4,
        borderRadius: 2,
        backgroundColor: '#fff',
    },
    list: { padding: 16, paddingBottom: 100 },
    empty: { alignItems: 'center', justifyContent: 'center', padding: 60 },
    itemContainer: {
        marginBottom: 16,
    },
    actions: {
        flexDirection: 'row',
        gap: 8,
        marginTop: -8,
        paddingHorizontal: 12,
        paddingBottom: 4,
    },
    actionBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        borderWidth: 1,
        gap: 6,
    },
    actionText: {
        fontSize: 11,
        fontWeight: '700',
    },
});
