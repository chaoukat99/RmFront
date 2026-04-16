import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Animated } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { GlassCard } from './GlassCard';
import { useTheme } from '../theme';
import { LinearGradient } from 'expo-linear-gradient';

interface LiveTrackingMapProps {
    from: string;
    to: string;
    status: string;
    realTimeLocation?: { latitude: number; longitude: number };
}

const CITY_COORDS: Record<string, { latitude: number; longitude: number }> = {
    'Casablanca': { latitude: 33.5731, longitude: -7.5898 },
    'Paris': { latitude: 48.8566, longitude: 2.3522 },
    'Rabat': { latitude: 34.0209, longitude: -6.8416 },
    'Lyon': { latitude: 45.7640, longitude: 4.8357 },
    'Fez': { latitude: 34.0331, longitude: -5.0003 },
    'Barcelona': { latitude: 41.3851, longitude: 2.1734 },
    'Marrakech': { latitude: 31.6295, longitude: -7.9811 },
    'Marseille': { latitude: 43.2965, longitude: 5.3698 },
    'Tangier': { latitude: 35.7595, longitude: -5.8340 },
    'Madrid': { latitude: 40.4168, longitude: -3.7038 },
    'Brussels': { latitude: 50.8503, longitude: 4.3517 },
    'Amsterdam': { latitude: 52.3676, longitude: 4.9041 },
    'London': { latitude: 51.5074, longitude: -0.1278 },
    'Agadir': { latitude: 30.4278, longitude: -9.5981 },
    'Nador': { latitude: 35.1681, longitude: -2.9335 },
    'Oujda': { latitude: 34.6814, longitude: -1.9086 },
    // Country Fallbacks (Center points)
    'Maroc': { latitude: 31.7917, longitude: -7.0926 },
    'France': { latitude: 46.2276, longitude: 2.2137 },
    'Espagne': { latitude: 40.4637, longitude: -3.7492 },
    'Belgique': { latitude: 50.5039, longitude: 4.4699 },
    'Pays-Bas': { latitude: 52.1326, longitude: 5.2913 },
};

const COUNTRY_NAME_MAP: Record<string, string> = {
    'fr': 'France', 'fra': 'France',
    'ma': 'Maroc', 'mar': 'Maroc',
    'es': 'Espagne', 'esp': 'Espagne',
    'be': 'Belgique', 'bel': 'Belgique',
    'nl': 'Pays-Bas', 'nld': 'Pays-Bas',
};

export const LiveTrackingMap = ({ from, to, status, realTimeLocation }: LiveTrackingMapProps) => {
    const theme = useTheme();
    const { colors } = theme;

    const findCoords = (locationStr: string, fallbackKey: string) => {
        if (!locationStr) return CITY_COORDS[fallbackKey];
        
        const normalized = locationStr.toLowerCase().trim();
        
        // 1. Try exact or partial city match
        const cityKey = Object.keys(CITY_COORDS).find(k => 
            k.toLowerCase() === normalized || normalized.includes(k.toLowerCase())
        );
        if (cityKey) return CITY_COORDS[cityKey];

        // 2. Try to find a country mentioned in the string
        const countryKey = Object.keys(COUNTRY_NAME_MAP).find(c => 
            normalized.includes(c) || normalized.includes(COUNTRY_NAME_MAP[c].toLowerCase())
        );
        if (countryKey) return CITY_COORDS[COUNTRY_NAME_MAP[countryKey]];

        // 3. Last resort fallback
        return CITY_COORDS[fallbackKey];
    };

    const startCoords = findCoords(from, 'Maroc');
    const endCoords = findCoords(to, 'France');

    const [currentPos, setCurrentPos] = useState(realTimeLocation || startCoords);
    const progressRef = useRef(0);

    useEffect(() => {
        if (realTimeLocation) {
            setCurrentPos(realTimeLocation);
            return;
        }

        if (status !== 'In Transit') return;

        const interval = setInterval(() => {
            progressRef.current += 0.01;
            if (progressRef.current > 1) progressRef.current = 0;

            const lat = startCoords.latitude + (endCoords.latitude - startCoords.latitude) * progressRef.current;
            const lng = startCoords.longitude + (endCoords.longitude - startCoords.longitude) * progressRef.current;

            setCurrentPos({ latitude: lat, longitude: lng });
        }, 1000);

        return () => clearInterval(interval);
    }, [status, startCoords, endCoords, realTimeLocation]);

    return (
        <View style={styles.container}>
            <View style={[styles.mapWrapper, { borderColor: colors.border, backgroundColor: theme.isDarkMode ? '#030B1A' : '#f8faff' }]}>
                <View style={styles.webMapPlaceholder}>
                    <FontAwesome5 name="map-marked-alt" size={40} color={colors.primary} style={{ opacity: 0.2 }} />
                    <Text style={[theme.typography.subtitle, { color: colors.textMuted, marginTop: 16, textAlign: 'center', paddingHorizontal: 20 }]}>
                        Mode simulation activé sur le Web
                    </Text>
                    <Text style={[theme.typography.caption, { color: colors.primary, marginTop: 10, fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace' }]}>
                        GPS: {currentPos.latitude.toFixed(4)}N, {Math.abs(currentPos.longitude).toFixed(4)}W
                    </Text>
                </View>

                {/* Simulated Route Visualizer */}
                <View style={styles.webProgressTrack}>
                    <View style={styles.routeLabelRow}>
                        <Text style={[styles.routeLabel, { color: colors.text }]}>{from || 'Origine'}</Text>
                        <Text style={[styles.routeLabel, { color: colors.text }]}>{to || 'Arrivée'}</Text>
                    </View>

                    <View style={styles.trackLineContainer}>
                        <View style={[styles.webLine, { backgroundColor: colors.border }]} />
                        <View style={[styles.webDot, { backgroundColor: '#00D4FF', left: 0 }]} />
                        <View style={[styles.webDot, { backgroundColor: '#10B981', right: 0 }]} />

                        <View style={[
                            styles.webTruck,
                            {
                                backgroundColor: colors.primary,
                                left: `${progressRef.current * 100}%`,
                                transform: [{ translateX: -15 }]
                            }
                        ]}>
                            <FontAwesome5 name="truck" size={12} color="#fff" />
                        </View>
                    </View>
                </View>

                <View style={[styles.statsOverlay, { backgroundColor: colors.surface + 'CC', borderColor: colors.border }]}>
                    <View style={styles.statItem}>
                        <FontAwesome5 name="tachometer-alt" size={12} color={colors.primary} />
                        <Text style={[styles.statText, { color: colors.text }]}>85 km/h</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <FontAwesome5 name="clock" size={12} color={colors.primary} />
                        <Text style={[styles.statText, { color: colors.text }]}>ETA: 2h 45m</Text>
                    </View>
                </View>

                {status !== 'In Transit' && (
                    <View style={styles.statusOverlay}>
                        <GlassCard style={styles.statusCard}>
                            <FontAwesome5
                                name={status === 'Delivered' ? 'check-circle' : 'clock'}
                                size={24}
                                color={status === 'Delivered' ? colors.success : colors.warning}
                            />
                            <Text style={[theme.typography.h4, { color: colors.text, marginTop: 8 }]}>
                                {status === 'Delivered' ? 'Colis Livré' : 'En attente'}
                            </Text>
                        </GlassCard>
                    </View>
                )}
            </View>
        </View>
    );
};

// Platform is needed for monospace check, although I used a string check above
import { Platform } from 'react-native';

const styles = StyleSheet.create({
    container: { height: 350, marginVertical: 10, borderRadius: 24, overflow: 'hidden' },
    mapWrapper: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: 'hidden', position: 'relative' },
    webMapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 60 },
    webProgressTrack: { position: 'absolute', top: '50%', left: 40, right: 40, transform: [{ translateY: -20 }] },
    routeLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    routeLabel: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
    trackLineContainer: { height: 40, justifyContent: 'center', position: 'relative' },
    webLine: { width: '100%', height: 2, position: 'absolute', top: 19 },
    webDot: { width: 10, height: 10, borderRadius: 5, position: 'absolute', top: 15 },
    webTruck: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', position: 'absolute', top: 5, elevation: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 3 },
    statsOverlay: { position: 'absolute', bottom: 16, left: 16, right: 16, flexDirection: 'row', padding: 12, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'space-around' },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    statText: { fontSize: 12, fontWeight: '700' },
    divider: { width: 1, height: 15, backgroundColor: 'rgba(255,255,255,0.2)' },
    statusOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
    statusCard: { padding: 24, alignItems: 'center' }
});
