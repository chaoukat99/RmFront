import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, Modal, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton, LocationPickerModal } from '../../components';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';
import api from '../../services/api';

export const TrajectoriesScreen = ({ navigation }: any) => {
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    const [trajectories, setTrajectories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    
    // Modal request
    const [showRequestModal, setShowRequestModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [fromCountry, setFromCountry] = useState('');
    const [fromCity, setFromCity] = useState('');
    const [toCountry, setToCountry] = useState('');
    const [toCity, setToCity] = useState('');
    const [showOriginModal, setShowOriginModal] = useState(false);
    const [showDestModal, setShowDestModal] = useState(false);

    useEffect(() => {
        loadTrajectories();
    }, []);

    const loadTrajectories = async () => {
        if (!user?.id) return;
        try {
            const { data } = await api.get(`/transporters/${user.id}/trajectories`);
            setTrajectories(data);
        } catch (e) {
            console.log('Error fetching trajectories', e);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadTrajectories();
        setRefreshing(false);
    };

    const handleSubmitRequest = async () => {
        if (!fromCountry || !fromCity || !toCountry || !toCity) {
            alert('Veuillez remplir tous les champs');
            return;
        }

        setSubmitting(true);
        try {
            await api.post('/transporters/trajectories', {
                from_country: fromCountry,
                from_city: fromCity,
                to_country: toCountry,
                to_city: toCity
            });
            setShowRequestModal(false);
            setFromCountry(''); setFromCity(''); setToCountry(''); setToCity('');
            Alert.alert("Demande Envoyée", "Votre demande a été envoyée et est en attente d'approbation par l'administrateur.");
            loadTrajectories();
        } catch (e: any) {
            Alert.alert("Erreur", e.response?.data?.error || "Erreur lors de la demande");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSelectOrigin = (country: string, city: string) => {
        setFromCountry(country);
        setFromCity(city);
        setShowOriginModal(false);
    };

    const handleSelectDest = (country: string, city: string) => {
        setToCountry(country);
        setToCity(city);
        setShowDestModal(false);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#16083A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                            <FontAwesome5 name="arrow-left" size={18} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.title}>Mes Trajets</Text>
                        <View style={{ width: 18 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView 
                contentContainerStyle={styles.content}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} />}
            >
                <View style={{ marginBottom: 20 }}>
                    <Text style={[theme.typography.body, { color: colors.textSecondary }]}>
                        Seuls les trajets approuvés peuvent être utilisés pour créer de nouveaux voyages.
                    </Text>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
                ) : (
                    <>
                        {trajectories.map((t) => (
                            <GlassCard key={t.id} style={{ marginBottom: 16 }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <View>
                                        <Text style={[theme.typography.subtitle, { color: colors.text }]}>
                                            <FontAwesome5 name="map-marker-alt" color={colors.success} size={12} /> {t.from_city}, {t.from_country}
                                        </Text>
                                        <FontAwesome5 name="arrow-down" color={colors.textMuted} size={10} style={{ marginVertical: 4, marginLeft: 2 }} />
                                        <Text style={[theme.typography.subtitle, { color: colors.text }]}>
                                            <FontAwesome5 name="flag-checkered" color={colors.primary} size={12} /> {t.to_city}, {t.to_country}
                                        </Text>
                                    </View>
                                    <View>
                                        {t.status === 'approved' && (
                                            <View style={[styles.badge, { backgroundColor: colors.success + '20' }]}>
                                                <Text style={{ color: colors.success, fontSize: 11, fontWeight: 'bold' }}>APPROUVÉ</Text>
                                            </View>
                                        )}
                                        {t.status === 'pending' && (
                                            <View style={[styles.badge, { backgroundColor: colors.warning + '20' }]}>
                                                <Text style={{ color: colors.warning, fontSize: 11, fontWeight: 'bold' }}>EN ATTENTE</Text>
                                            </View>
                                        )}
                                        {t.status === 'rejected' && (
                                            <View style={[styles.badge, { backgroundColor: colors.danger + '20' }]}>
                                                <Text style={{ color: colors.danger, fontSize: 11, fontWeight: 'bold' }}>REFUSÉ</Text>
                                            </View>
                                        )}
                                    </View>
                                </View>
                            </GlassCard>
                        ))}

                        <View style={{ marginTop: 24 }}>
                            <GlowingButton 
                                title="Demander un autre trajet" 
                                onPress={() => setShowRequestModal(true)} 
                                variant="outline"
                            />
                        </View>
                    </>
                )}
            </ScrollView>

            {/* Request Modal */}
            <Modal visible={showRequestModal} animationType="slide" transparent>
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                    <View style={{ backgroundColor: theme.isDarkMode ? '#0D1424' : '#fff', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24 }}>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>Demander un Trajet</Text>
                        
                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>DÉPART</Text>
                        <TouchableOpacity
                            style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                            onPress={() => setShowOriginModal(true)}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <FontAwesome5 name="map-marker-alt" size={14} color={colors.success} style={{ marginRight: 12 }} />
                                <Text style={{ color: fromCity ? colors.text : colors.textMuted }}>
                                    {fromCity ? `${fromCity}, ${fromCountry}` : "Sélectionner origine"}
                                </Text>
                            </View>
                            <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} />
                        </TouchableOpacity>

                        <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8, marginTop: 16 }]}>DESTINATION</Text>
                        <TouchableOpacity
                            style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                            onPress={() => setShowDestModal(true)}
                        >
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <FontAwesome5 name="flag-checkered" size={14} color={colors.primary} style={{ marginRight: 12 }} />
                                <Text style={{ color: toCity ? colors.text : colors.textMuted }}>
                                    {toCity ? `${toCity}, ${toCountry}` : "Sélectionner destination"}
                                </Text>
                            </View>
                            <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} />
                        </TouchableOpacity>

                        <View style={{ marginTop: 24, flexDirection: 'row', gap: 12 }}>
                            <View style={{ flex: 1 }}>
                                <GlowingButton title="Annuler" onPress={() => setShowRequestModal(false)} variant="ghost" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <GlowingButton title="Envoyer" onPress={handleSubmitRequest} isLoading={submitting} />
                            </View>
                        </View>
                    </View>
                </View>
            </Modal>

            <LocationPickerModal
                visible={showOriginModal}
                onClose={() => setShowOriginModal(false)}
                onSelect={handleSelectOrigin}
                title="Lieu de Départ"
            />
            <LocationPickerModal
                visible={showDestModal}
                onClose={() => setShowDestModal(false)}
                onSelect={handleSelectDest}
                title="Lieu d'Arrivée"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8 },
    backBtn: { width: 32, height: 32, justifyContent: 'center' },
    title: { fontSize: 20, fontWeight: '800', color: '#fff' },
    content: { padding: 20, paddingBottom: 100 },
    badge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    pickerButton: {
        height: 52,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
});
