import React, { useState, useRef, useEffect } from 'react';
import {
    View, StyleSheet, Text, KeyboardAvoidingView, Platform,
    ScrollView, Image, Animated, TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5 } from '@expo/vector-icons';
import { NeonInput, GlowingButton, LegalFooter } from '../../components';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';
import { useTheme } from '../../theme';


export const LoginScreen = ({ navigation }: any) => {
    const { login } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('password');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(30)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 80, friction: 8, useNativeDriver: true }),
        ]).start();
    }, []);

    const handleLogin = async () => {
        if (!email) { setError('Veuillez entrer votre email'); return; }
        setLoading(true);
        setError('');
        try {
            const { data } = await api.post('/auth/login', { email, password });
            login({ 
                id: data.user.id, 
                name: data.user.name, 
                role: data.user.role as any, 
                email: data.user.email, 
                avatar: data.user.avatar, 
                phone: data.user.phone, 
                status: data.user.status as any 
            }, data.token);
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'Erreur de connexion');
        } finally {
            setLoading(false);
        }
    };

    const gradientColors = theme.isDarkMode
        ? ['#030B1A', '#0D1424', '#030B1A'] as const
        : ['#EEF4FF', '#DBEAFE', '#EEF4FF'] as const;

    return (
        <LinearGradient colors={gradientColors} style={styles.container}>
            {/* Background decorations */}
            <View style={[styles.topGlow, { backgroundColor: colors.primary + '20' }]} />

            <KeyboardAvoidingView
                style={styles.kav}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <Animated.View style={[styles.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
                        <View style={[styles.logoWrap, {
                            borderColor: colors.primary + '40',
                            shadowColor: colors.primary,
                        }]}>
                            <Image
                                source={require('../../../logo.jpeg')}
                                style={styles.logo}
                                resizeMode="cover"
                            />
                        </View>
                        <Text style={[styles.title, { color: colors.text }]}>Rm Tawssil</Text>
                        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                            Connectez-vous à votre espace
                        </Text>
                    </Animated.View>


                    {/* Card */}
                    <Animated.View style={[
                        styles.card,
                        {
                            backgroundColor: theme.isDarkMode ? 'rgba(17, 24, 39, 0.95)' : '#FFFFFF',
                            borderColor: colors.cardBorder,
                            opacity: fadeAnim,
                            transform: [{ translateY: slideAnim }],
                            shadowColor: colors.primary,
                        }
                    ]}>
                        <NeonInput
                            label="Email"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            placeholder="votre@email.com"
                            icon="envelope"
                        />
                        <NeonInput
                            label="Mot de passe"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            placeholder="Votre mot de passe"
                            icon="lock"
                        />

                        {error ? (
                            <View style={[styles.errorBox, { backgroundColor: colors.dangerBg, borderColor: colors.danger }]}>
                                <FontAwesome5 name="exclamation-circle" size={13} color={colors.danger} />
                                <Text style={[theme.typography.caption, { color: colors.danger, marginLeft: 6 }]}>{error}</Text>
                            </View>
                        ) : null}

                        <View style={{ marginTop: 8 }}>
                            <GlowingButton
                                title="Se connecter"
                                onPress={handleLogin}
                                isLoading={loading}
                                size="lg"
                            />
                        </View>

                        <View style={[styles.divider, { backgroundColor: colors.border }]} />

                        <GlowingButton
                            title="Créer un compte"
                            variant="outline"
                            onPress={() => navigation.navigate('Register')}
                        />
                    </Animated.View>

                    <LegalFooter />
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    kav: { flex: 1 },
    topGlow: {
        position: 'absolute',
        width: 300,
        height: 300,
        borderRadius: 150,
        top: -100,
        alignSelf: 'center',
    },
    scroll: {
        flexGrow: 1,
        padding: 24,
        paddingTop: 60,
        justifyContent: 'center',
    },
    header: {
        alignItems: 'center',
        marginBottom: 28,
    },
    logoWrap: {
        borderWidth: 2,
        borderRadius: 32,
        marginBottom: 16,
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.4,
        shadowRadius: 16,
        elevation: 8,
    },
    logo: {
        width: 96,
        height: 96,
        borderRadius: 28,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        letterSpacing: -0.5,
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
    },
    quickRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
        gap: 8,
    },
    quickBtn: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 12,
    },
    card: {
        padding: 24,
        borderRadius: 28,
        borderWidth: 1,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
        elevation: 10,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        marginBottom: 12,
    },
    divider: {
        height: 1,
        marginVertical: 16,
    },
});
