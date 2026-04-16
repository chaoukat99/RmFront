import React, { useState } from 'react';
import {
    View, StyleSheet, Text, KeyboardAvoidingView, Platform,
    ScrollView, TouchableOpacity, Image, Alert
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NeonInput, GlowingButton, GlassCard, LocationPickerModal, LegalFooter } from '../../components';
import { useAuthStore, UserRole } from '../../store/useAuthStore';
import api from '../../services/api';
import { useTheme } from '../../theme';

const ROLES: { key: UserRole; label: string; icon: string; color: string; description: string }[] = [
    { key: 'client', label: 'Client', icon: 'user', color: '#00D4FF', description: 'Envoyer des colis' },
    { key: 'transporter', label: 'Transporteur', icon: 'truck', color: '#A78BFA', description: 'Transporter des colis' },
];

const DocumentPicker = ({ label, icon, onPicked, imageUri }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    
    const pickImage = async () => {
        // Just-in-time notice (CNDP)
        Alert.alert(
            'Vérification d\'identité',
            'RM TAWSSIL a besoin d\'accéder à vos documents (Permis, CIN, Carte Grise) uniquement pour vérifier votre identité en tant que transporteur professionnel. Ces données sont stockées de manière sécurisée conformément à la loi 09-08.',
            [
                { text: 'Annuler', style: 'cancel' },
                {
                    text: 'Continuer',
                    onPress: async () => {
                        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
                        if (status !== 'granted') {
                            Alert.alert('Permission refusée', 'Accès à la galerie requis pour vérifier vos documents.');
                            return;
                        }

                        const result = await ImagePicker.launchImageLibraryAsync({
                            mediaTypes: ['images'],
                            allowsEditing: true,
                            quality: 0.7,
                        });

                        if (!result.canceled) {
                            onPicked(result.assets[0].uri);
                        }
                    }
                }
            ]
        );
    };

    return (
        <TouchableOpacity 
            style={[styles.docPicker, { borderColor: imageUri ? colors.success : colors.border, backgroundColor: theme.isDarkMode ? 'rgba(255,255,255,0.05)' : '#f9f9f9' }]} 
            onPress={pickImage}
        >
            {imageUri ? (
                <Image source={{ uri: imageUri }} style={styles.docPreview} />
            ) : (
                <View style={styles.docPlaceholder}>
                    <FontAwesome5 name={icon} size={20} color={colors.textMuted} />
                    <Text style={[theme.typography.caption, { color: colors.textSecondary, marginTop: 8 }]}>{label}</Text>
                </View>
            )}
            {imageUri && (
                <View style={[styles.docSuccess, { backgroundColor: colors.success }]}>
                    <FontAwesome5 name="check" size={8} color="#fff" />
                </View>
            )}
        </TouchableOpacity>
    );
};

export const RegisterScreen = ({ navigation }: any) => {
    const { login } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('client');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [acceptTerms, setAcceptTerms] = useState(false);
    const [acceptPrivacy, setAcceptPrivacy] = useState(false);
    const [acceptMarketing, setAcceptMarketing] = useState(false); // Optional — unchecked by default

    // Transporter specific
    const [fromCountry, setFromCountry] = useState('');
    const [fromCity, setFromCity] = useState('');
    const [toCountry, setToCountry] = useState('');
    const [toCity, setToCity] = useState('');
    const [showOriginModal, setShowOriginModal] = useState(false);
    const [showDestModal, setShowDestModal] = useState(false);

    // Documents
    const [profileImg, setProfileImg] = useState<string | null>(null);
    const [licenseImg, setLicenseImg] = useState<string | null>(null);
    const [registrationImg, setRegistrationImg] = useState<string | null>(null);
    const [vehiclePhotos, setVehiclePhotos] = useState<string[]>([]);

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

    const handleRegister = async () => {
        if (!name || !email || !password) { setError('Veuillez remplir les champs obligatoires'); return; }
        
        if (!acceptTerms || !acceptPrivacy) {
            setError('Vous devez accepter les CGU et la Politique de Confidentialité');
            return;
        }

        if (role === 'transporter') {
            if (!fromCountry || !fromCity || !toCountry || !toCity) {
                setError('Veuillez spécifier votre trajet habituel');
                return;
            }
            if (!licenseImg || !registrationImg) {
                setError('Veuillez télécharger votre permis et carte grise');
                return;
            }
        }

        setLoading(true);
        setError('');

        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('email', email);
            formData.append('phone', phone);
            formData.append('password', password);
            formData.append('role', role);

            if (role === 'transporter') {
                formData.append('trajectory', JSON.stringify({
                    from_country: fromCountry,
                    from_city: fromCity,
                    to_country: toCountry,
                    to_city: toCity
                }));

                // Files
                const appendFile = (uri: string, fieldName: string) => {
                    const filename = uri.split('/').pop();
                    const match = /\.(\w+)$/.exec(filename || '');
                    const type = match ? `image/${match[1]}` : `image`;
                    formData.append(fieldName, { uri, name: filename, type } as any);
                };

                if (licenseImg) appendFile(licenseImg, 'driver_license');
                if (registrationImg) appendFile(registrationImg, 'registration_document');
                if (profileImg) appendFile(profileImg, 'avatar'); // If backend supports it
                
                vehiclePhotos.forEach((uri, idx) => {
                    appendFile(uri, 'vehicle_photos');
                });
            }

            const { data } = await api.post('/auth/register', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            login({
                id: data.user.id,
                name: data.user.name,
                email: data.user.email,
                phone: data.user.phone,
                role: data.user.role,
                status: data.user.status,
            }, data.token);
            
            if (role === 'transporter') {
                Alert.alert("Inscription réussie", "Votre compte transporteur est en attente de vérification par l'administrateur.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'Erreur d\'inscription');
        } finally {
            setLoading(false);
        }
    };

    const bg = theme.isDarkMode
        ? ['#030B1A', '#0D1424', '#030B1A'] as const
        : ['#EEF4FF', '#DBEAFE', '#EEF4FF'] as const;

    return (
        <LinearGradient colors={bg} style={styles.container}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

                    {/* Header */}
                    <View style={styles.header}>
                        <View style={[styles.logoWrap, { borderColor: colors.primary + '40' }]}>
                            <Image
                                source={require('../../../logo.jpeg')}
                                style={styles.logo}
                                resizeMode="cover"
                            />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>Créer un compte</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Rejoignez Rm Tawssil aujourd'hui
                        </Text>
                    </View>

                    {/* Role selector */}
                    <Text style={[theme.typography.label, { color: colors.textMuted, marginBottom: 10 }]}>
                        Choisissez votre espace
                    </Text>
                    <View style={styles.roleGrid}>
                        {ROLES.map(r => (
                            <TouchableOpacity
                                key={r.key}
                                style={[
                                    styles.roleCard,
                                    {
                                        backgroundColor: role === r.key
                                            ? r.color + '18'
                                            : (theme.isDarkMode ? 'rgba(17,24,39,0.7)' : '#FFFFFF'),
                                        borderColor: role === r.key ? r.color : colors.border,
                                        borderWidth: role === r.key ? 2 : 1,
                                        shadowColor: role === r.key ? r.color : 'transparent',
                                    }
                                ]}
                                onPress={() => setRole(r.key)}
                                activeOpacity={0.82}
                            >
                                <View style={[styles.roleIcon, { backgroundColor: r.color + '20' }]}>
                                    <FontAwesome5 name={r.icon} size={20} color={r.color} />
                                </View>
                                <Text style={[theme.typography.subtitle, { color: role === r.key ? r.color : colors.text, marginTop: 8 }]}>
                                    {r.label}
                                </Text>
                                <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 2, textAlign: 'center' }]}>
                                    {r.description}
                                </Text>
                                {role === r.key && (
                                    <View style={[styles.checkMark, { backgroundColor: r.color }]}>
                                        <FontAwesome5 name="check" size={9} color="#fff" />
                                    </View>
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Form card */}
                    <View style={[
                        styles.card,
                        {
                            backgroundColor: theme.isDarkMode ? 'rgba(17, 24, 39, 0.95)' : '#FFFFFF',
                            borderColor: colors.cardBorder,
                        }
                    ]}>
                        <NeonInput label="Nom complet" value={name} onChangeText={setName} placeholder="Votre nom" icon="user" />
                        <NeonInput label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="votre@email.com" icon="envelope" />
                        <NeonInput label="Téléphone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="+212 6 ..." icon="phone" />
                        <NeonInput label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimum 6 caractères" icon="lock" />

                        {error ? (
                            <View style={[styles.infoBox, { backgroundColor: colors.dangerBg, borderColor: colors.danger + '44' }]}>
                                <FontAwesome5 name="exclamation-circle" size={13} color={colors.danger} />
                                <Text style={[theme.typography.caption, { color: colors.danger, marginLeft: 8, flex: 1 }]}>
                                    {error}
                                </Text>
                            </View>
                        ) : null}

                        {role === 'transporter' && (
                            <View style={{ marginBottom: 16 }}>
                                <Text style={[theme.typography.label, { color: colors.textMuted, marginBottom: 12 }]}>
                                    Trajet régulier
                                </Text>
                                
                                <TouchableOpacity
                                    style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border }]}
                                    onPress={() => setShowOriginModal(true)}
                                >
                                    <View style={styles.pickerButtonContent}>
                                        <FontAwesome5 name="map-marker-alt" size={14} color={colors.success} style={{ marginRight: 12 }} />
                                        <Text style={{ color: fromCity ? colors.text : colors.textMuted }}>
                                            {fromCity ? `${fromCity}, ${fromCountry}` : "Départ (ex: Casablanca)"}
                                        </Text>
                                    </View>
                                    <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} />
                                </TouchableOpacity>

                                <View style={{ height: 16, alignItems: 'center' }}>
                                    <View style={{ width: 1, height: 16, backgroundColor: colors.border, borderStyle: 'dashed' }} />
                                </View>

                                <TouchableOpacity
                                    style={[styles.pickerButton, { backgroundColor: colors.background, borderColor: colors.border, marginBottom: 24 }]}
                                    onPress={() => setShowDestModal(true)}
                                >
                                    <View style={styles.pickerButtonContent}>
                                        <FontAwesome5 name="flag-checkered" size={14} color={colors.primary} style={{ marginRight: 12 }} />
                                        <Text style={{ color: toCity ? colors.text : colors.textMuted }}>
                                            {toCity ? `${toCity}, ${toCountry}` : "Arrivée (ex: Paris)"}
                                        </Text>
                                    </View>
                                    <FontAwesome5 name="chevron-down" size={12} color={colors.textMuted} />
                                </TouchableOpacity>

                                <Text style={[theme.typography.label, { color: colors.textMuted, marginBottom: 12 }]}>
                                    Documents & Photos
                                </Text>
                                
                                <View style={styles.docsRow}>
                                    <DocumentPicker 
                                        label="Photo Profil" 
                                        icon="user-circle" 
                                        imageUri={profileImg} 
                                        onPicked={setProfileImg} 
                                    />
                                    <DocumentPicker 
                                        label="Permis" 
                                        icon="id-card" 
                                        imageUri={licenseImg} 
                                        onPicked={setLicenseImg} 
                                    />
                                </View>
                                <View style={[styles.docsRow, { marginTop: 12 }]}>
                                    <DocumentPicker 
                                        label="Carte Grise" 
                                        icon="file-contract" 
                                        imageUri={registrationImg} 
                                        onPicked={setRegistrationImg} 
                                    />
                                    <DocumentPicker 
                                        label="Véhicule" 
                                        icon="truck" 
                                        imageUri={vehiclePhotos[0]} 
                                        onPicked={(uri: string) => setVehiclePhotos([uri])} 
                                    />
                                </View>

                                <View style={[styles.infoBox, { backgroundColor: colors.warningBg, borderColor: colors.warning + '44', marginTop: 16 }]}>
                                    <FontAwesome5 name="info-circle" size={13} color={colors.warning} />
                                    <Text style={[theme.typography.caption, { color: colors.warning, marginLeft: 8, flex: 1 }]}>
                                        Vos documents seront vérifiés manuellement par notre équipe avant validation du compte.
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* Legal Consents — CNDP Compliant: none pre-checked */}
                        <View style={styles.legalSection}>
                            {/* Mandatory: CGU */}
                            <TouchableOpacity
                                style={styles.checkboxRow}
                                onPress={() => setAcceptTerms(!acceptTerms)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: acceptTerms ? colors.primary : 'transparent' }]}>
                                    {acceptTerms && <FontAwesome5 name="check" size={10} color="#fff" />}
                                </View>
                                <Text style={[theme.typography.caption, { color: colors.textSecondary, marginLeft: 10, flex: 1 }]}>
                                    J'accepte les{' '}
                                    <Text style={{ color: colors.primary, fontWeight: 'bold' }} onPress={() => navigation.navigate(role === 'transporter' ? 'TransporterTerms' : 'Terms')}>
                                        Conditions Générales d'Utilisation (CGU)
                                    </Text>
                                    {' '}*
                                </Text>
                            </TouchableOpacity>

                            {/* Mandatory: Privacy */}
                            <TouchableOpacity
                                style={[styles.checkboxRow, { marginTop: 12 }]}
                                onPress={() => setAcceptPrivacy(!acceptPrivacy)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.checkbox, { borderColor: colors.primary, backgroundColor: acceptPrivacy ? colors.primary : 'transparent' }]}>
                                    {acceptPrivacy && <FontAwesome5 name="check" size={10} color="#fff" />}
                                </View>
                                <Text style={[theme.typography.caption, { color: colors.textSecondary, marginLeft: 10, flex: 1 }]}>
                                    J'accepte la{' '}
                                    <Text style={{ color: colors.primary, fontWeight: 'bold' }} onPress={() => navigation.navigate('Privacy')}>
                                        Politique de Confidentialité
                                    </Text>
                                    {' '}(Données CNDP) *
                                </Text>
                            </TouchableOpacity>

                            {/* Optional: Marketing — explicitly unchecked by default */}
                            <TouchableOpacity
                                style={[styles.checkboxRow, { marginTop: 12 }]}
                                onPress={() => setAcceptMarketing(!acceptMarketing)}
                                activeOpacity={0.7}
                            >
                                <View style={[styles.checkbox, { borderColor: colors.textMuted, backgroundColor: acceptMarketing ? colors.primary : 'transparent' }]}>
                                    {acceptMarketing && <FontAwesome5 name="check" size={10} color="#fff" />}
                                </View>
                                <Text style={[theme.typography.caption, { color: colors.textMuted, marginLeft: 10, flex: 1 }]}>
                                    J'accepte de recevoir des offres et nouveautés RM TAWSSIL par email{' '}
                                    <Text style={{ fontStyle: 'italic' }}>(optionnel)</Text>
                                </Text>
                            </TouchableOpacity>

                            <Text style={[theme.typography.caption, { color: colors.textMuted, marginTop: 8 }]}>
                                * Champs obligatoires. Aucune case n'est pré-cochée (Loi 09-08 CNDP).
                            </Text>
                        </View>

                        <View style={{ marginTop: 24 }}>
                            <GlowingButton title="S'inscrire" onPress={handleRegister} isLoading={loading} size="lg" />
                        </View>

                        <View style={[styles.divider, { backgroundColor: colors.border }]} />

                        <GlowingButton
                            title="Déjà un compte? Se connecter"
                            variant="ghost"
                            onPress={() => navigation.goBack()}
                        />
                    </View>
                    <LegalFooter />
                </ScrollView>
            </KeyboardAvoidingView>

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
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { flexGrow: 1, padding: 24, paddingTop: 60 },
    header: { alignItems: 'center', marginBottom: 28 },
    logoWrap: {
        borderWidth: 2, borderRadius: 28, marginBottom: 16,
        shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 8,
    },
    logo: { width: 80, height: 80, borderRadius: 22 },
    title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.5, marginBottom: 4 },
    subtitle: { fontSize: 14 },
    roleGrid: { flexDirection: 'row', gap: 10, marginBottom: 20 },
    roleCard: {
        flex: 1,
        alignItems: 'center',
        borderRadius: 18,
        padding: 14,
        position: 'relative',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 5,
    },
    roleIcon: {
        width: 46, height: 46, borderRadius: 14,
        alignItems: 'center', justifyContent: 'center',
    },
    checkMark: {
        position: 'absolute', top: 8, right: 8,
        width: 18, height: 18, borderRadius: 9,
        alignItems: 'center', justifyContent: 'center',
    },
    card: {
        padding: 24, borderRadius: 28, borderWidth: 1,
        shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 8,
    },
    infoBox: {
        flexDirection: 'row', alignItems: 'flex-start',
        padding: 12, borderRadius: 12, borderWidth: 1, marginBottom: 16,
    },
    divider: { height: 1, marginVertical: 16 },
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
    legalSection: {
        marginTop: 8,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    checkboxRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 6,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
    },
    docsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    docPicker: {
        flex: 1,
        height: 100,
        borderRadius: 16,
        borderWidth: 1,
        borderStyle: 'dashed',
        overflow: 'hidden',
    },
    docPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    docPreview: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    docSuccess: {
        position: 'absolute',
        top: 6,
        right: 6,
        width: 16,
        height: 16,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#fff',
    }
});
