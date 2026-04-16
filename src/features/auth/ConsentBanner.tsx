import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView, Animated
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../theme';

const CONSENT_KEY = '@rmtawssil_consent_given';

export const ConsentBanner = () => {
    const [visible, setVisible] = useState(false);
    const [detailed, setDetailed] = useState(false);
    const [analytics, setAnalytics] = useState(false);
    const [marketing, setMarketing] = useState(false);
    const { colors, isDarkMode } = useTheme() as any;
    const slideAnim = React.useRef(new Animated.Value(600)).current;
    const opacityAnim = React.useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const checkConsent = async () => {
            try {
                const val = await AsyncStorage.getItem(CONSENT_KEY);
                if (!val) {
                    setVisible(true);
                    Animated.parallel([
                        Animated.timing(slideAnim, {
                            toValue: 0,
                            duration: 500,
                            useNativeDriver: true,
                        }),
                        Animated.timing(opacityAnim, {
                            toValue: 1,
                            duration: 500,
                            useNativeDriver: true,
                        })
                    ]).start();
                }
            } catch (err) {
                console.log('Consent check error:', err);
                // If storage fails, don't block the user
                setVisible(false);
            }
        };
        checkConsent();
    }, [slideAnim, opacityAnim]);

    const saveConsent = async (accepted: boolean, analyticsVal = false, marketingVal = false) => {
        try {
            await AsyncStorage.setItem(CONSENT_KEY, JSON.stringify({
                accepted,
                analytics: analyticsVal,
                marketing: marketingVal,
                date: new Date().toISOString(),
            }));
        } catch (err) {
            console.log('Consent save error:', err);
        }
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 600,
                duration: 300,
                useNativeDriver: true,
            }),
            Animated.timing(opacityAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
            })
        ]).start(() => setVisible(false));
    };

    if (!visible) return null;

    return (
        <Animated.View 
            style={[
                styles.overlay, 
                { 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    zIndex: 9999,
                    elevation: 9999,
                    opacity: opacityAnim,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                }
            ]}
            pointerEvents={visible ? 'auto' : 'none'}
        >
            <Animated.View style={[styles.banner, { backgroundColor: isDarkMode ? '#0F172A' : '#fff', transform: [{ translateY: slideAnim }] }]}>
                <LinearGradient colors={['#03234c', '#1E40AF']} style={styles.bannerHeader}>
                    <FontAwesome5 name="shield-alt" size={20} color="#fff" />
                    <Text style={styles.bannerHeaderText}>Votre vie privée</Text>
                </LinearGradient>

                <ScrollView style={styles.bannerBody} showsVerticalScrollIndicator={false}>
                    <Text style={[styles.bannerTitle, { color: colors.text }]}>
                        RM TAWSSIL utilise des traceurs
                    </Text>
                    <Text style={[styles.bannerDesc, { color: colors.textSecondary }]}>
                        Nous utilisons des cookies et technologies similaires pour faire fonctionner l'application, analyser son utilisation et vous proposer des services personnalisés. Ces données sont traitées conformément à la loi n°09-08 et au RGPD.
                    </Text>
                    <Text style={[styles.bannerDesc, { color: colors.textSecondary }]}>
                        Les cookies{' '}<Text style={{ fontWeight: 'bold' }}>indispensables</Text>{' '}(fonctionnement de l'app) ne peuvent pas être refusés.
                    </Text>

                    {detailed && (
                        <View style={styles.detailSection}>
                            <TouchableOpacity
                                style={styles.toggleRow}
                                onPress={() => setAnalytics(!analytics)}
                            >
                                <View style={[styles.toggle, { backgroundColor: analytics ? '#10B981' : colors.border }]}>
                                    <View style={[styles.toggleThumb, { left: analytics ? 22 : 2 }]} />
                                </View>
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={[styles.toggleLabel, { color: colors.text }]}>Cookies d'analyse</Text>
                                    <Text style={[styles.toggleDesc, { color: colors.textMuted }]}>Nous aident à améliorer l'application</Text>
                                </View>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.toggleRow, { marginTop: 12 }]}
                                onPress={() => setMarketing(!marketing)}
                            >
                                <View style={[styles.toggle, { backgroundColor: marketing ? '#10B981' : colors.border }]}>
                                    <View style={[styles.toggleThumb, { left: marketing ? 22 : 2 }]} />
                                </View>
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={[styles.toggleLabel, { color: colors.text }]}>Cookies marketing</Text>
                                    <Text style={[styles.toggleDesc, { color: colors.textMuted }]}>Offres promotionnelles personnalisées</Text>
                                </View>
                            </TouchableOpacity>
                        </View>
                    )}
                </ScrollView>

                <View style={styles.bannerActions}>
                    {/* REFUSE — equally visible as Accept */}
                    <TouchableOpacity
                        style={[styles.refuseBtn, { borderColor: colors.border }]}
                        onPress={() => saveConsent(false, false, false)}
                    >
                        <Text style={[styles.refuseBtnText, { color: colors.textSecondary }]}>
                            Tout refuser
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.customizeBtn}
                        onPress={() => setDetailed(!detailed)}
                    >
                        <Text style={styles.customizeBtnText}>
                            {detailed ? 'Masquer' : 'Personnaliser'}
                        </Text>
                    </TouchableOpacity>

                    {/* ACCEPT — equal size/prominence */}
                    <TouchableOpacity
                        style={styles.acceptBtn}
                        onPress={() => detailed
                            ? saveConsent(true, analytics, marketing)
                            : saveConsent(true, true, true)
                        }
                    >
                        <LinearGradient colors={['#1E40AF', '#03234c']} style={styles.acceptGradient}>
                            <Text style={styles.acceptBtnText}>
                                {detailed ? 'Confirmer' : 'Tout accepter'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </Animated.View>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    banner: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: '80%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 20,
    },
    bannerHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        gap: 10,
    },
    bannerHeaderText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
    bannerBody: { padding: 20, maxHeight: 280 },
    bannerTitle: { fontSize: 18, fontWeight: '800', marginBottom: 12 },
    bannerDesc: { fontSize: 13, lineHeight: 20, marginBottom: 10 },
    detailSection: {
        marginTop: 16,
        padding: 16,
        borderRadius: 14,
        backgroundColor: 'rgba(30,64,175,0.06)',
    },
    toggleRow: { flexDirection: 'row', alignItems: 'center' },
    toggle: { width: 46, height: 26, borderRadius: 13, justifyContent: 'center', position: 'relative' },
    toggleThumb: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', elevation: 2 },
    toggleLabel: { fontSize: 14, fontWeight: '600' },
    toggleDesc: { fontSize: 12, marginTop: 2 },
    bannerActions: {
        flexDirection: 'row',
        padding: 16,
        paddingBottom: 30,
        gap: 8,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.06)',
    },
    refuseBtn: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    refuseBtnText: { fontSize: 13, fontWeight: '700' },
    customizeBtn: {
        flex: 1,
        height: 46,
        borderRadius: 12,
        backgroundColor: 'rgba(30,64,175,0.08)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    customizeBtnText: { color: '#1E40AF', fontSize: 13, fontWeight: '700' },
    acceptBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
    acceptGradient: { height: 46, justifyContent: 'center', alignItems: 'center' },
    acceptBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
