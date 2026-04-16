import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { NeonInput, GlowingButton, GlassCard, LocationPickerModal } from '../../components';
import { useDeliveryStore } from '../../store/useDeliveryStore';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { useTheme } from '../../theme';

const PACKAGE_TYPES = ['Vêtements', 'Électronique', 'Documents', 'Cadeaux', 'Alimentaire', 'Autres'];

const SelectRow = ({ label, options, selected, onSelect, color }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    return (
        <View style={{ marginBottom: 16 }}>
            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>{label}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {options.map((o: string) => (
                    <TouchableOpacity
                        key={o}
                        style={{
                            paddingHorizontal: 14,
                            paddingVertical: 8,
                            borderRadius: 10,
                            borderWidth: selected === o ? 2 : 1,
                            borderColor: selected === o ? (color || colors.primary) : colors.border,
                            backgroundColor: selected === o ? (color || colors.primary) + '18' : colors.card,
                        }}
                        onPress={() => onSelect(o)}
                    >
                        <Text style={[
                            theme.typography.caption,
                            { color: selected === o ? (color || colors.primary) : colors.textSecondary, fontWeight: '700' }
                        ]}>
                            {o}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

export const ClientCreateDelivery = ({ route, navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    const { addDelivery } = useDeliveryStore();
    const { user } = useAuthStore();

    const transporterId = route?.params?.transporterId;
    const voyageId = route?.params?.voyageId;

    const [form, setForm] = useState({
        fromCountry: route?.params?.fromCountry || 'Maroc', 
        toCountry: route?.params?.toCountry || 'France',
        fromCity: route?.params?.fromCity || '', 
        toCity: route?.params?.toCity || '',
        pickupAddress: '', pickupPhone: '',
        weight: '',
        packageType: 'Normal',
        customPackageType: '',
        description: '',
        urgent: false, insured: false,
    });

    const [step, setStep] = useState(route?.params?.voyageId ? 2 : 1);
    const [loading, setLoading] = useState(false);

    const [modalVisible, setModalVisible] = useState(false);
    const [activeLocationType, setActiveLocationType] = useState<'from' | 'to'>('from');

    const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

    const handleSubmit = async () => {
        // Basic frontend validation
        if (!form.fromCity || !form.toCity) {
            Alert.alert('Incomplet', 'Veuillez sélectionner une ville de départ et de destination.');
            setStep(1);
            return;
        }
        if (!form.pickupAddress || !form.pickupPhone) {
            Alert.alert('Incomplet', 'Veuillez remplir les informations de ramassage.');
            setStep(2);
            return;
        }
        if (form.packageType === 'Personnalisé' && !form.customPackageType) {
            Alert.alert('Incomplet', 'Veuillez préciser le type de colis personnalisé.');
            setStep(3);
            return;
        }
        if (!form.weight) {
            Alert.alert('Incomplet', 'Veuillez indiquer le poids estimé.');
            setStep(3);
            return;
        }

        setLoading(true);
        try {
            const payload = {
                origin: `${form.fromCity}, ${form.fromCountry}`,
                destination: `${form.toCity}, ${form.toCountry}`,
                pickup_address: form.pickupAddress,
                pickup_phone: form.pickupPhone,
                weight: form.weight.includes('kg') ? form.weight : form.weight + 'kg',
                package_type: form.packageType === 'Personnalisé' ? form.customPackageType : form.packageType,
                description: form.description || "Aucune description",
                is_urgent: form.urgent,
                is_insured: form.insured,
                request_date: new Date().toISOString().split('T')[0],
                transporter_id: transporterId || undefined,
                voyage_id: voyageId || undefined,
            };

            const { data } = await api.post('/deliveries', payload);
            
            // Re-fetch or add to local store manually (mapping names to frontend)
            const result = {
                id: data.id,
                trackingCode: data.tracking_code,
                origin: payload.origin,
                destination: payload.destination,
                status: 'Pending',
                clientId: user?.id,
                ...form
            };
            addDelivery(result as any);
            
            if (transporterId) {
                Alert.alert(
                    '✅ Demande créée!',
                    `Génial! Commencez à discuter avec le transporteur pour confirmer le ramassage.`,
                    [{ text: 'Ouvrir le chat', onPress: () => navigation.navigate('My Demandes', { screen: 'Chat', params: { deliveryId: data.id, recipientId: transporterId } }) }]
                );
            } else {
                Alert.alert(
                    '✅ Demande créée!',
                    `Votre code de suivi: ${data.tracking_code}\n\nVotre demande est maintenant en attente d'un transporteur.`,
                    [{ text: 'Voir mes demandes', onPress: () => navigation.navigate('My Demandes') }]
                );
            }
        } catch(error: any) {
            console.error('Submit delivery error:', error.response?.data);
            const errorMsg = error.response?.data?.error || 'Erreur lors de la création';
            const details = error.response?.data?.details;
            
            if (details && Array.isArray(details)) {
                const combinedErrors = details.map((d: any) => d.message).join('\n');
                Alert.alert('Erreur de validation', combinedErrors);
            } else {
                Alert.alert('Erreur', errorMsg);
            }
        } finally {
            setLoading(false);
        }
    };

    const STEPS = ['Itinéraire', 'Ramassage', 'Colis', 'Options'];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Header */}
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F1E35'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <Text style={styles.headerTitle}>Nouvelle Demande</Text>

                    {/* Step indicator */}
                    <View style={styles.stepRow}>
                        {STEPS.map((s, i) => (
                            <React.Fragment key={s}>
                                <TouchableOpacity
                                    style={[
                                        styles.stepDot,
                                        step > i + 1 && { backgroundColor: '#10B981' },
                                        step === i + 1 && { backgroundColor: '#00D4FF', width: 36 },
                                        step < i + 1 && { backgroundColor: 'rgba(255,255,255,0.2)' },
                                    ]}
                                    onPress={() => step > i + 1 && setStep(i + 1)}
                                >
                                    {step > i + 1
                                        ? <FontAwesome5 name="check" size={10} color="#fff" />
                                        : <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{i + 1}</Text>
                                    }
                                </TouchableOpacity>
                                <Text style={[{ color: step === i + 1 ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: '600' }]}>{s}</Text>
                                {i < STEPS.length - 1 && (
                                    <View style={[styles.stepLine, { backgroundColor: step > i + 1 ? '#10B981' : 'rgba(255,255,255,0.2)' }]} />
                                )}
                            </React.Fragment>
                        ))}
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
                {/* STEP 1: Itinerary */}
                {step === 1 && (
                    <GlassCard>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                            📍 Itinéraire
                        </Text>

                        <View style={{ marginBottom: 20 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>DÉPART</Text>
                            <TouchableOpacity
                                style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => {
                                    setActiveLocationType('from');
                                    setModalVisible(true);
                                }}
                            >
                                <FontAwesome5 name="map-marker-alt" size={14} color="#00D4FF" style={{ marginRight: 12 }} />
                                <Text style={{ color: form.fromCity ? colors.text : colors.textMuted }}>
                                    {form.fromCity ? `${form.fromCity}, ${form.fromCountry}` : "Sélectionner origine"}
                                </Text>
                                <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
                            </TouchableOpacity>
                        </View>

                        <View style={{ marginBottom: 24 }}>
                            <Text style={[theme.typography.caption, { color: colors.textSecondary, marginBottom: 8 }]}>DESTINATION</Text>
                            <TouchableOpacity
                                style={[styles.pickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                                onPress={() => {
                                    setActiveLocationType('to');
                                    setModalVisible(true);
                                }}
                            >
                                <FontAwesome5 name="flag-checkered" size={14} color="#A78BFA" style={{ marginRight: 12 }} />
                                <Text style={{ color: form.toCity ? colors.text : colors.textMuted }}>
                                    {form.toCity ? `${form.toCity}, ${form.toCountry}` : "Sélectionner destination"}
                                </Text>
                                <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
                            </TouchableOpacity>
                        </View>

                        <GlowingButton title="Continuer →" onPress={() => setStep(2)} size="lg" />
                    </GlassCard>
                )}

                {/* STEP 2: Ramassage */}
                {step === 2 && (
                    <GlassCard>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                            🏗️ Ramassage
                        </Text>
                        <Text style={[theme.typography.caption, { color: colors.textMuted, marginBottom: 16 }]}>
                            Indiquez où le transporteur doit venir chercher le colis.
                        </Text>
                        <NeonInput
                            label="Adresse de ramassage"
                            value={form.pickupAddress}
                            onChangeText={v => set('pickupAddress', v)}
                            placeholder="Ex: 42 Rue des Lilas, Etage 2"
                            icon="home"
                        />
                        <NeonInput
                            label="Téléphone de contact"
                            value={form.pickupPhone}
                            onChangeText={v => set('pickupPhone', v)}
                            keyboardType="phone-pad"
                            placeholder="Ex: +212 6..."
                            icon="phone"
                        />
                        <View style={styles.btnRow}>
                            <GlowingButton title="← Retour" onPress={() => setStep(1)} variant="outline" fullWidth={false} />
                            <View style={{ width: 12 }} />
                            <GlowingButton title="Continuer →" onPress={() => setStep(3)} />
                        </View>
                    </GlassCard>
                )}

                {/* STEP 3: Package details */}
                {step === 3 && (
                    <GlassCard>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                            📦 Détails du colis
                        </Text>
                        <SelectRow 
                            label="Type de colis" 
                            options={['Normal', 'Personnalisé']} 
                            selected={form.packageType} 
                            onSelect={(v: string) => set('packageType', v)} 
                        />
                        
                        {form.packageType === 'Personnalisé' && (
                            <NeonInput 
                                label="Précisez le type" 
                                value={form.customPackageType} 
                                onChangeText={v => set('customPackageType', v)} 
                                placeholder="Ex: Meubles, Pièces auto..." 
                                icon="edit" 
                            />
                        )}

                        <NeonInput label="Poids estimé (kg)" value={form.weight} onChangeText={v => set('weight', v)} keyboardType="numeric" placeholder="Ex: 5" icon="weight-hanging" />
                        <NeonInput label="Description du colis" value={form.description} onChangeText={v => set('description', v)} placeholder="Décrivez le contenu ici..." multiline numberOfLines={4} icon="align-left" />
                        <View style={styles.btnRow}>
                            <GlowingButton title="← Retour" onPress={() => setStep(2)} variant="outline" fullWidth={false} />
                            <View style={{ width: 12 }} />
                            <GlowingButton title="Continuer →" onPress={() => setStep(4)} />
                        </View>
                    </GlassCard>
                )}

                {/* STEP 4: Options */}
                {step === 4 && (
                    <GlassCard>
                        <Text style={[theme.typography.h3, { color: colors.text, marginBottom: 20 }]}>
                            ⚡ Options
                        </Text>

                        <TouchableOpacity
                            style={[styles.optionRow, { borderColor: form.urgent ? colors.danger : colors.border, backgroundColor: form.urgent ? colors.dangerBg : colors.card }]}
                            onPress={() => set('urgent', !form.urgent)}
                        >
                            <FontAwesome5 name="bolt" size={20} color={form.urgent ? colors.danger : colors.textMuted} />
                            <View style={{ flex: 1, marginLeft: 14 }}>
                                <Text style={[theme.typography.subtitle, { color: colors.text }]}>Livraison urgente</Text>
                                <Text style={[theme.typography.caption, { color: colors.textMuted }]}>Priorité maximale, +30% du tarif</Text>
                            </View>
                            <View style={[styles.toggle, { backgroundColor: form.urgent ? colors.danger : colors.border }]}>
                                <View style={[styles.toggleDot, { transform: [{ translateX: form.urgent ? 16 : 0 }] }]} />
                            </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.optionRow, { borderColor: form.insured ? colors.success : colors.border, backgroundColor: form.insured ? colors.successBg : colors.card }]}
                            onPress={() => set('insured', !form.insured)}
                        >
                            <FontAwesome5 name="shield-alt" size={20} color={form.insured ? colors.success : colors.textMuted} />
                            <View style={{ flex: 1, marginLeft: 14 }}>
                                <Text style={[theme.typography.subtitle, { color: colors.text }]}>Assurance colis</Text>
                                <Text style={[theme.typography.caption, { color: colors.textMuted }]}>Protection jusqu'à la valeur déclarée</Text>
                            </View>
                            <View style={[styles.toggle, { backgroundColor: form.insured ? colors.success : colors.border }]}>
                                <View style={[styles.toggleDot, { transform: [{ translateX: form.insured ? 16 : 0 }] }]} />
                            </View>
                        </TouchableOpacity>

                        {/* Summary */}
                        <GlassCard glowing style={{ marginTop: 16 }} padding={16}>
                            <Text style={[theme.typography.h4, { color: colors.text, marginBottom: 10 }]}>Récapitulatif</Text>
                            {[
                                { label: 'Trajet', value: `${form.fromCity || '?'}, ${form.fromCountry} → ${form.toCity || '?'}, ${form.toCountry}` },
                                { label: 'Poids', value: form.weight ? form.weight + ' kg' : '—' },
                                { label: 'Type', value: form.packageType === 'Personnalisé' ? form.customPackageType : form.packageType },
                                { label: 'Urgent', value: form.urgent ? 'Oui' : 'Non' },
                                { label: 'Assuré', value: form.insured ? 'Oui' : 'Non' },
                            ].map(({ label, value }) => (
                                <View key={label} style={styles.summaryRow}>
                                    <Text style={[theme.typography.caption, { color: colors.textMuted }]}>{label}</Text>
                                    <Text style={[theme.typography.caption, { color: colors.text, fontWeight: '600' }]}>{value}</Text>
                                </View>
                            ))}
                        </GlassCard>

                        <View style={[styles.btnRow, { marginTop: 20 }]}>
                            <GlowingButton title="← Retour" onPress={() => setStep(2)} variant="outline" fullWidth={false} />
                            <View style={{ width: 12 }} />
                            <GlowingButton
                                title="🚀 Créer l'expédition"
                                onPress={handleSubmit}
                                isLoading={loading}
                            />
                        </View>
                    </GlassCard>
                )}
            </ScrollView>

            <LocationPickerModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                title={activeLocationType === 'from' ? "Ville de départ" : "Ville de destination"}
                onSelect={(country, city) => {
                    if (activeLocationType === 'from') {
                        setForm(f => ({ ...f, fromCountry: country, fromCity: city }));
                    } else {
                        setForm(f => ({ ...f, toCountry: country, toCity: city }));
                    }
                    setModalVisible(false);
                }}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 20, paddingBottom: 20 },
    headerTitle: {
        fontSize: 22, fontWeight: '800', color: '#fff',
        letterSpacing: -0.4, paddingTop: 8, marginBottom: 16,
    },
    stepRow: {
        flexDirection: 'row', alignItems: 'center', gap: 6,
    },
    stepDot: {
        width: 28, height: 28, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
    },
    stepLine: { flex: 1, height: 2, borderRadius: 1 },
    scroll: { padding: 16, paddingBottom: 100 },
    btnRow: { flexDirection: 'row', alignItems: 'center' },
    optionRow: {
        flexDirection: 'row', alignItems: 'center',
        padding: 16, borderRadius: 14, borderWidth: 1.5, marginBottom: 12,
    },
    toggle: {
        width: 38, height: 22, borderRadius: 11, padding: 3,
    },
    toggleDot: {
        width: 16, height: 16, borderRadius: 8, backgroundColor: '#fff',
    },
    summaryRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        paddingVertical: 5, borderBottomWidth: 0.5, borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    pickerButton: {
        height: 52,
        borderRadius: 12,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
    },
});
