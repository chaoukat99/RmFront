import React, { useEffect, useRef } from 'react';
import {
    View, StyleSheet, Text, Image, SafeAreaView, Animated, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlowingButton } from '../../components';
import { useTheme } from '../../theme';
import { FontAwesome5 } from '@expo/vector-icons';

const { width, height } = Dimensions.get('window');

const Feature = ({ icon, label, color }: { icon: string; label: string; color: string }) => {
    const { colors, typography } = useTheme();
    return (
        <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: color + '22' }]}>
                <FontAwesome5 name={icon} size={16} color={color} />
            </View>
            <Text style={[typography.caption, { color: 'rgba(255,255,255,0.85)', marginTop: 6 }]}>
                {label}
            </Text>
        </View>
    );
};

export const LandingScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const slideAnim = useRef(new Animated.Value(40)).current;
    const scaleAnim = useRef(new Animated.Value(0.8)).current;

    useEffect(() => {
        Animated.parallel([
            Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
            Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 8, useNativeDriver: true }),
            Animated.spring(scaleAnim, { toValue: 1, tension: 60, friction: 8, useNativeDriver: true }),
        ]).start();
    }, []);

    return (
        <LinearGradient
            colors={['#030B1A', '#0B1A35', '#03234c']}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.9, y: 1 }}
            style={styles.container}
        >
            {/* Decorative glow orbs */}
            <View style={[styles.orb, styles.orb1]} />
            <View style={[styles.orb, styles.orb2]} />

            <SafeAreaView style={styles.safe}>
                <Animated.View style={[
                    styles.content,
                    { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
                ]}>
                    {/* Logo */}
                    <Animated.View style={[styles.logoWrap, { transform: [{ scale: scaleAnim }] }]}>
                        <View style={styles.logoRing}>
                            <Image
                                source={require('../../../logo.jpeg')}
                                style={styles.logo}
                                resizeMode="cover"
                            />
                        </View>
                        <View style={styles.logoBadge}>
                            <FontAwesome5 name="shipping-fast" size={10} color="#fff" />
                        </View>
                    </Animated.View>

                    {/* Title */}
                    <Text style={[styles.brand, { color: '#FFFFFF' }]}>
                        Rm Tawssil
                    </Text>
                    <Text style={styles.tagline}>
                        Morocco — Europe Logistics
                    </Text>

                    {/* Divider */}
                    <View style={styles.dividerRow}>
                        <View style={styles.divLine} />
                        <View style={styles.divDot} />
                        <View style={styles.divLine} />
                    </View>

                    {/* Quote */}
                    <Text style={styles.quote}>
                        "La plateforme intelligente qui connecte{'\n'}transporteurs et clients."
                    </Text>

                    {/* Features grid */}
                    <View style={styles.features}>
                        <Feature icon="users" label="3 Espaces" color="#00D4FF" />
                        <Feature icon="route" label="Maroc-Europe" color="#A78BFA" />
                        <Feature icon="shield-alt" label="Sécurisé" color="#34D399" />
                        <Feature icon="bolt" label="Temps réel" color="#FBBF24" />
                    </View>
                </Animated.View>

                {/* CTA */}
                <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
                    <View style={styles.btnRow}>
                        <GlowingButton
                            title="Commencer"
                            onPress={() => navigation.navigate('Login')}
                            size="lg"
                        />
                    </View>
                    <View style={[styles.btnRow, { marginTop: 12 }]}>
                        <GlowingButton
                            title="Créer un compte"
                            onPress={() => navigation.navigate('Register')}
                            variant="ghost"
                            size="md"
                        />
                    </View>
                    <Text style={styles.hint}>
                        Tip: Utilisez 'admin', 'transporter' ou 'client' dans l'email
                    </Text>
                </Animated.View>
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    safe: { flex: 1, paddingHorizontal: 24 },
    orb: {
        position: 'absolute',
        borderRadius: 999,
        opacity: 0.15,
    },
    orb1: {
        width: 280,
        height: 280,
        backgroundColor: '#00D4FF',
        top: -80,
        right: -80,
    },
    orb2: {
        width: 200,
        height: 200,
        backgroundColor: '#8B5CF6',
        bottom: 100,
        left: -60,
    },
    content: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 20,
    },
    logoWrap: {
        position: 'relative',
        marginBottom: 28,
    },
    logoRing: {
        padding: 4,
        borderRadius: 40,
        borderWidth: 2,
        borderColor: 'rgba(0, 212, 255, 0.5)',
        shadowColor: '#00D4FF',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.6,
        shadowRadius: 20,
        elevation: 20,
    },
    logo: {
        width: 120,
        height: 120,
        borderRadius: 34,
    },
    logoBadge: {
        position: 'absolute',
        bottom: -6,
        right: -6,
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#00D4FF',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#030B1A',
    },
    brand: {
        fontSize: 40,
        fontWeight: '900',
        letterSpacing: -1,
        marginBottom: 4,
    },
    tagline: {
        fontSize: 14,
        color: 'rgba(0, 212, 255, 0.85)',
        fontWeight: '600',
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginBottom: 28,
    },
    dividerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '60%',
        marginBottom: 24,
    },
    divLine: {
        flex: 1,
        height: 1,
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    divDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#00D4FF',
        marginHorizontal: 8,
    },
    quote: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.75)',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 36,
        fontStyle: 'italic',
    },
    features: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        width: '100%',
        marginBottom: 8,
    },
    featureItem: {
        alignItems: 'center',
        width: 70,
    },
    featureIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    footer: {
        paddingBottom: 40,
    },
    btnRow: {
        width: '100%',
    },
    hint: {
        fontSize: 11,
        color: 'rgba(255,255,255,0.4)',
        textAlign: 'center',
        marginTop: 16,
    },
});
