import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, FlatList, ActivityIndicator, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import DateTimePicker from '@react-native-community/datetimepicker';
import { GlowingButton, GlassCard, CustomInput, LocationPickerModal } from '../../components';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/useAuthStore';
import { useVoyageStore } from '../../store/useVoyageStore';
import api from '../../services/api';

export const AddVoyageScreen = ({ route, navigation }: any) => {
    const { voyageId } = route.params || {};
    const theme = useTheme();
    const { colors } = theme;
    const { user } = useAuthStore();
    const { addVoyage, updateVoyage } = useVoyageStore();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(false);

    // Form State
    const [trajectories, setTrajectories] = useState<any[]>([]);
    const [trajectoryId, setTrajectoryId] = useState('');
    const [departureDate, setDepartureDate] = useState(new Date());
    const [arrivalDate, setArrivalDate] = useState(new Date(Date.now() + 86400000 * 3)); // Default +3 days
    const [pricePerKg, setPricePerKg] = useState('');

    useEffect(() => {
        loadData();
    }, [voyageId]);

    const loadData = async () => {
        setFetching(true);
        try {
            // Fetch trajectories
            const trajRes = await api.get(`/transporters/${user?.id}/trajectories`);
            const approved = trajRes.data.filter((t: any) => t.status === 'approved');
            setTrajectories(approved);
            
            if (voyageId) {
                const { data } = await api.get(`/voyages/${voyageId}`);
                setDepartureDate(new Date(data.departure_date));
                setArrivalDate(new Date(data.estimated_arrival));
                setPricePerKg(data.price_per_kg?.toString() || '');
                // It's an edit so we trust the server data
            } else if (approved.length > 0) {
                setTrajectoryId(approved[0].id);
            }
        } catch (error) {
            console.error('Error loading data:', error);
            alert('Impossible de charger les données');
        } finally {
            setFetching(false);
        }
    };

    const [showTrajectoryModal, setShowTrajectoryModal] = useState(false);
    
    // Date Picker State
    const [showDepDatePicker, setShowDepDatePicker] = useState(false);
    const [showArrDatePicker, setShowArrDatePicker] = useState(false);

    const handleSubmit = async () => {
        if (!trajectoryId && !voyageId) {
            alert('Veuillez sélectionner un trajet approuvé');
            return;
        }

        setLoading(true);
        try {
            const body = {
                trajectory_id: trajectoryId,
                departure_date: departureDate.toISOString(),
                estimated_arrival: arrivalDate.toISOString(),
                price_per_kg: pricePerKg ? parseFloat(pricePerKg) : undefined,
            };

            if (voyageId) {
                await api.put(`/voyages/${voyageId}`, body);
                // Update local store or refresh parent
                updateVoyage(voyageId, {
                    departureDate: departureDate.toISOString(),
                    arrivalDate: arrivalDate.toISOString(),
                    pricePerKg: pricePerKg ? parseFloat(pricePerKg) : undefined,
                } as any);
                alert('Voyage mis à jour avec succès');
            } else {
                const traj = trajectories.find(t => t.id === trajectoryId);
                const { data } = await api.post('/voyages', body);
                const newVoyage = {
                    id: data.id,
                    transporterId: user?.id || 't1',
                    fromCountry: traj?.from_country,
                    fromCity: traj?.from_city,
                    toCountry: traj?.to_country,
                    toCity: traj?.to_city,
                    departureDate: departureDate.toISOString(),
                    arrivalDate: arrivalDate.toISOString(),
                    pricePerKg: pricePerKg ? parseFloat(pricePerKg) : undefined,
                    status: 'upcoming' as const,
                };
                addVoyage(newVoyage);
                alert('Voyage créé avec succès');
            }
            navigation.goBack();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Erreur lors de l\'opération');
            console.error('Error submitting voyage:', error);
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }


    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#16083A'] : ['#4C1D95', '#7C3AED']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <FontAwesome5 name="arrow-left" size={18} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.title}>Ajouter un Voyage</Text>
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <GlassCard style={{ marginBottom: 20 }}>
                    <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                        📍 Trajet
                    </Text>

                    {trajectories.length === 0 ? (
                        <View style={{ padding: 16, backgroundColor: colors.danger + '20', borderRadius: 12 }}>
                            <Text style={[theme.typography.body, { color: colors.danger }]}>
                                Vous n'avez aucun trajet approuvé. Veuillez en demander un depuis votre tableau de bord.
                            </Text>
                        </View>
                    ) : (
                        <View>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>SÉLECTIONNER LE TRAJET</Text>
                            <TouchableOpacity
                                style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => { if (!voyageId) setShowTrajectoryModal(true); }}
                                disabled={!!voyageId} // Cannot change trajectory if editing
                            >
                                <View style={styles.pickerButtonContent}>
                                    <FontAwesome5 name="route" size={14} color={colors.primary} style={{ marginRight: 12 }} />
                                    <Text style={{ color: colors.text }}>
                                        {trajectories.find(t => t.id === trajectoryId)
                                            ? `${trajectories.find(t => t.id === trajectoryId).from_city} ➔ ${trajectories.find(t => t.id === trajectoryId).to_city}`
                                            : "Veuillez sélectionner un trajet"}
                                    </Text>
                                </View>
                                {!voyageId && <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} />}
                            </TouchableOpacity>
                        </View>
                    )}
                </GlassCard>

                <GlassCard style={{ marginBottom: 20 }}>
                    <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                        💰 Tarif
                    </Text>
                    <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>PRIX PAR KILO (MAD / €)</Text>
                    <TextInput
                        style={[styles.pickerButton, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
                        placeholder="Ex: 2.5"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="numeric"
                        value={pricePerKg}
                        onChangeText={setPricePerKg}
                    />
                </GlassCard>

                <GlassCard style={{ marginBottom: 30 }}>
                    <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                        📅 Dates
                    </Text>

                    <View style={styles.dateRow}>
                        <View style={{ flex: 1, marginRight: 8 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>DÉPART</Text>
                            <TouchableOpacity
                                style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => setShowDepDatePicker(true)}
                            >
                                <FontAwesome5 name="calendar-alt" size={14} color={colors.primary} style={{ marginRight: 8 }} />
                                <Text style={{ color: colors.text }}>{departureDate.toLocaleDateString()}</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={{ flex: 1, marginLeft: 8 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>ARRIVÉE ESTIMÉE</Text>
                            <TouchableOpacity
                                style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => setShowArrDatePicker(true)}
                            >
                                <FontAwesome5 name="calendar-check" size={14} color={colors.success} style={{ marginRight: 8 }} />
                                <Text style={{ color: colors.text }}>{arrivalDate.toLocaleDateString()}</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    {(showDepDatePicker || showArrDatePicker) && (
                        <DateTimePicker
                            value={showDepDatePicker ? departureDate : arrivalDate}
                            mode="date"
                            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                            minimumDate={new Date()}
                            onChange={(event, selectedDate) => {
                                if (showDepDatePicker) {
                                    setShowDepDatePicker(false);
                                    if (selectedDate) setDepartureDate(selectedDate);
                                } else {
                                    setShowArrDatePicker(false);
                                    if (selectedDate) setArrivalDate(selectedDate);
                                }
                            }}
                        />
                    )}
                </GlassCard>

                <GlowingButton
                    title="CRÉER LE VOYAGE"
                    onPress={handleSubmit}
                    isLoading={loading}
                    variant="primary"
                />
            </ScrollView>

            <Modal visible={showTrajectoryModal} animationType="slide" transparent>
                <View style={{ flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <View style={{ backgroundColor: theme.isDarkMode ? '#0D1424' : '#fff', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>Sélectionner un Trajet</Text>
                        {trajectories.map(t => (
                            <TouchableOpacity
                                key={t.id}
                                style={{
                                    paddingVertical: 16,
                                    borderBottomWidth: 1,
                                    borderBottomColor: colors.border,
                                    flexDirection: 'row',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                                onPress={() => { setTrajectoryId(t.id); setShowTrajectoryModal(false); }}
                            >
                                <Text style={{ color: colors.text, fontSize: 16 }}>{t.from_city} ({t.from_country}) ➔ {t.to_city} ({t.to_country})</Text>
                                {t.id === trajectoryId && <FontAwesome5 name="check" color={colors.primary} size={16} />}
                            </TouchableOpacity>
                        ))}
                        <TouchableOpacity onPress={() => setShowTrajectoryModal(false)} style={{ marginTop: 20, padding: 16, alignItems: 'center' }}>
                            <Text style={{ color: colors.danger, fontWeight: 'bold' }}>Fermer</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerRow: { flexDirection: 'row', alignItems: 'center', paddingTop: 8 },
    backButton: { marginRight: 16, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 20, fontWeight: '800', color: '#fff' },
    content: { padding: 16 },
    pickerButton: {
        height: 52,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
    },
    pickerButtonContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    connectorContainer: {
        alignItems: 'center',
        height: 24,
    },
    connector: {
        width: 2,
        flex: 1,
        borderStyle: 'dashed',
        borderRadius: 1,
    },
    dateRow: { flexDirection: 'row', alignItems: 'center' },
});
