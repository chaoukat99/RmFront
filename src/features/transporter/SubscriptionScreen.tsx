import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { GlassCard, GlowingButton } from '../../components';
import { useAuthStore } from '../../store/useAuthStore';
import { useTheme } from '../../theme';
import api from '../../services/api';

const DocumentItem = ({ label, icon, status, uri, onPick }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    const getStatusColor = () => {
        switch (status) {
            case 'approved': return colors.success;
            case 'pending': return colors.warning;
            case 'rejected': return colors.danger;
            default: return colors.textMuted;
        }
    };

    const getStatusLabel = () => {
        switch (status) {
            case 'approved': return 'Validé';
            case 'pending': return 'En vérification';
            case 'rejected': return 'Refusé';
            default: return 'Non fourni';
        }
    };

    return (
        <GlassCard style={styles.docCard}>
            <View style={styles.docInfo}>
                <View style={[styles.docIcon, { backgroundColor: colors.primary + '15' }]}>
                    <FontAwesome5 name={icon} size={18} color={colors.primary} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[theme.typography.subtitle, { color: colors.text }]}>{label}</Text>
                    <View style={styles.statusRow}>
                        <View style={[styles.statusDot, { backgroundColor: getStatusColor() }]} />
                        <Text style={[theme.typography.caption, { color: getStatusColor() }]}>{getStatusLabel()}</Text>
                    </View>
                </View>
                <TouchableOpacity 
                    style={[styles.uploadBtn, { borderColor: colors.primary }]} 
                    onPress={onPick}
                    disabled={status === 'approved' || status === 'pending'}
                >
                    <FontAwesome5 name={uri ? "sync-alt" : "upload"} size={12} color={colors.primary} />
                </TouchableOpacity>
            </View>
            {uri && (
                <Image source={{ uri }} style={styles.docPreview} />
            )}
        </GlassCard>
    );
};

export const SubscriptionScreen = ({ navigation }: any) => {
    const { user, updateUser } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    const [loading, setLoading] = useState(false);
    const [docs, setDocs] = useState<any[]>([]);
    
    // Form picks
    const [pickedDocs, setPickedDocs] = useState<Record<string, string>>({});

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            const { data } = await api.get('/transporters/me/documents');
            setDocs(data);
        } catch (err) {
            console.log('Load docs err:', err);
        }
    };

    const pickImage = async (key: string) => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') return;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.7,
        });

        if (!result.canceled) {
            setPickedDocs(prev => ({ ...prev, [key]: result.assets[0].uri }));
        }
    };

    const handleSubmitDocs = async () => {
        if (Object.keys(pickedDocs).length === 0) return;
        
        setLoading(true);
        try {
            const formData = new FormData();
            
            Object.entries(pickedDocs).forEach(([key, uri]) => {
                const filename = uri.split('/').pop();
                const match = /\.(\w+)$/.exec(filename || '');
                const type = match ? `image/${match[1]}` : `image`;
                formData.append(key, { uri, name: filename, type } as any);
            });

            await api.post('/transporters/documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            Alert.alert("Succès", "Vos documents ont été envoyés pour vérification.");
            setPickedDocs({});
            loadDocuments();
        } catch (err: any) {
            Alert.alert("Erreur", err.response?.data?.error || "Impossible d'envoyer les documents");
        } finally {
            setLoading(false);
        }
    };

    const handleUpgrade = async () => {
        setLoading(true);
        try {
            await api.post('/transporters/subscription/request');
            Alert.alert("Demande envoyée", "Votre demande d'abonnement Premium est en attente.");
            updateUser({ ...user, subscription_status: 'pending' });
        } catch (err: any) {
            Alert.alert("Erreur", err.response?.data?.error || "Erreur lors de la demande");
        } finally {
            setLoading(false);
        }
    };

    const getDocStatus = (type: string) => {
        const doc = docs.find(d => d.doc_type === type);
        return doc ? doc.status : 'not_found';
    };

    const getDocUri = (type: string) => {
        if (pickedDocs[type]) return pickedDocs[type];
        const doc = docs.find(d => d.doc_type === type);
        if (doc) return doc.file_url.startsWith('http') ? doc.file_url : `${api.defaults.baseURL}${doc.file_url}`;
        return null;
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#1E40AF'] : ['#03234c', '#2563EB']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Dossier Transporteur</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {/* Subscription Card */}
                <GlassCard style={styles.subscriptionCard}>
                    <LinearGradient
                        colors={['#F59E0B', '#D97706']}
                        style={styles.premiumBadge}
                    >
                        <FontAwesome5 name="gem" size={12} color="#fff" />
                        <Text style={styles.premiumText}>MEMBRE PREMIUM</Text>
                    </LinearGradient>
                    
                    <Text style={[theme.typography.h3, { color: colors.text, marginTop: 12 }]}>Abonnement Professionnel</Text>
                    <Text style={[theme.typography.bodySmall, { color: colors.textSecondary, marginTop: 8 }]}>
                        Débloquez l'accès illimité aux missions et améliorez votre visibilité.
                    </Text>

                    <View style={styles.priceRow}>
                        <Text style={[styles.currency, { color: colors.primary }]}>€</Text>
                        <Text style={[styles.price, { color: colors.text }]}>29.99</Text>
                        <Text style={[styles.period, { color: colors.textMuted }]}>/ mois</Text>
                    </View>

                    {user?.subscription_status === 'active' ? (
                        <View style={styles.activeStatus}>
                            <FontAwesome5 name="check-circle" size={16} color={colors.success} />
                            <Text style={[styles.activeText, { color: colors.success }]}>Abonnement Actif</Text>
                        </View>
                    ) : user?.subscription_status === 'pending' ? (
                        <View style={styles.pendingStatus}>
                            <FontAwesome5 name="clock" size={16} color={colors.warning} />
                            <Text style={[styles.pendingText, { color: colors.warning }]}>Demande en cours...</Text>
                        </View>
                    ) : (
                        <GlowingButton 
                            title="Devenir Premium" 
                            onPress={handleUpgrade} 
                            isLoading={loading}
                        />
                    )}
                </GlassCard>

                {/* Documents Section */}
                <View style={styles.sectionHeader}>
                    <Text style={[theme.typography.h4, { color: colors.text }]}>Vos Documents d'Identité</Text>
                    <Text style={[theme.typography.caption, { color: colors.textMuted }]}>Requis pour la validation légale</Text>
                </View>

                <DocumentItem 
                    label="Permis de Conduire" 
                    icon="id-card" 
                    status={getDocStatus('driver_license')} 
                    uri={getDocUri('driver_license') || pickedDocs['driver_license']}
                    onPick={() => pickImage('driver_license')}
                />

                <DocumentItem 
                    label="Carte Grise (V5C)" 
                    icon="file-contract" 
                    status={getDocStatus('vehicle_registration')} 
                    uri={getDocUri('vehicle_registration') || pickedDocs['registration_document']}
                    onPick={() => pickImage('registration_document')}
                />

                <DocumentItem 
                    label="Photos du Transporteur / Véhicule" 
                    icon="truck" 
                    status={getDocStatus('vehicle_photo')} 
                    uri={getDocUri('vehicle_photo') || pickedDocs['vehicle_photos']}
                    onPick={() => pickImage('vehicle_photos')}
                />

                {Object.keys(pickedDocs).length > 0 && (
                    <View style={{ marginTop: 20, marginBottom: 40 }}>
                        <GlowingButton 
                            title="Envoyer les modifications" 
                            onPress={handleSubmitDocs} 
                            isLoading={loading}
                            variant="primary"
                        />
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingBottom: 20 },
    headerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 10 },
    backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
    headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
    content: { padding: 16, paddingBottom: 100 },
    subscriptionCard: { padding: 20, marginBottom: 24, alignItems: 'center' },
    premiumBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
    premiumText: { color: '#fff', fontSize: 10, fontWeight: '900' },
    priceRow: { flexDirection: 'row', alignItems: 'baseline', marginVertical: 20 },
    currency: { fontSize: 20, fontWeight: 'bold' },
    price: { fontSize: 40, fontWeight: '800', marginHorizontal: 4 },
    period: { fontSize: 14 },
    activeStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: 'rgba(16, 185, 129, 0.1)' },
    activeText: { fontWeight: 'bold', fontSize: 14 },
    pendingStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, borderRadius: 12, backgroundColor: 'rgba(245, 158, 11, 0.1)' },
    pendingText: { fontWeight: 'bold', fontSize: 14 },
    sectionHeader: { marginBottom: 16, paddingLeft: 4 },
    docCard: { padding: 16, marginBottom: 12 },
    docInfo: { flexDirection: 'row', alignItems: 'center' },
    docIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
    uploadBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
    docPreview: { width: '100%', height: 120, borderRadius: 12, marginTop: 16, resizeMode: 'cover' },
});
