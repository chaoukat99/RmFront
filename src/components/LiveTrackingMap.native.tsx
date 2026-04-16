import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, Text, Dimensions, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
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
    const endCoords = findCoords(to, 'France'); // Default to center of FR if nothing found, but logic above is now dynamic

    const [currentPos, setCurrentPos] = useState(realTimeLocation || startCoords);
    const [path, setPath] = useState([realTimeLocation || startCoords]);
    const progressRef = useRef(0);

    // Update position if realTimeLocation changes
    useEffect(() => {
        if (realTimeLocation) {
            setCurrentPos(realTimeLocation);
            setPath(prev => [...prev.slice(-20), realTimeLocation]);
        }
    }, [realTimeLocation]);

    // Track if we are using simulation or real data
    const isSimulated = !realTimeLocation;

    // Calculate region with minimum deltas
    const region = {
        latitude: realTimeLocation ? realTimeLocation.latitude : (startCoords.latitude + endCoords.latitude) / 2,
        longitude: realTimeLocation ? realTimeLocation.longitude : (startCoords.longitude + endCoords.longitude) / 2,
        latitudeDelta: Math.max(Math.abs(startCoords.latitude - endCoords.latitude) * 1.5, 0.05),
        longitudeDelta: Math.max(Math.abs(startCoords.longitude - endCoords.longitude) * 1.5, 0.05),
    };

    useEffect(() => {
        if (status !== 'In Transit' || !isSimulated) return;

        const interval = setInterval(() => {
            progressRef.current += 0.01;
            if (progressRef.current > 1) progressRef.current = 0;

            const lat = startCoords.latitude + (endCoords.latitude - startCoords.latitude) * progressRef.current;
            const lng = startCoords.longitude + (endCoords.longitude - startCoords.longitude) * progressRef.current;

            const jitterLat = lat + (Math.random() - 0.5) * 0.01;
            const jitterLng = lng + (Math.random() - 0.5) * 0.01;

            const newPos = { latitude: jitterLat, longitude: jitterLng };
            setCurrentPos(newPos);
            setPath(prev => [...prev.slice(-20), newPos]);
        }, 3000);

        return () => clearInterval(interval);
    }, [status, startCoords, endCoords, isSimulated]);

    return (
        <View style={styles.container}>
            <View style={[styles.mapWrapper, { borderColor: colors.border }]}>
                <MapView
                    provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                    style={styles.map}
                    initialRegion={region}
                    customMapStyle={theme.isDarkMode ? darkMapStyle : []}
                >
                    <Marker coordinate={startCoords} title="Origine">
                        <View style={[styles.marker, { backgroundColor: '#00D4FF' }]}>
                            <FontAwesome5 name="map-marker-alt" size={14} color="#fff" />
                        </View>
                    </Marker>
                    <Marker coordinate={endCoords} title="Arrivée">
                        <View style={[styles.marker, { backgroundColor: '#10B981' }]}>
                            <FontAwesome5 name="flag-checkered" size={14} color="#fff" />
                        </View>
                    </Marker>
                    <Marker coordinate={currentPos} flat anchor={{ x: 0.5, y: 0.5 }}>
                        <View style={[styles.transporterMarker, { backgroundColor: colors.primary }]}>
                            <FontAwesome5 name="truck" size={12} color="#fff" />
                        </View>
                    </Marker>
                    <Polyline
                        coordinates={[startCoords, ...path, endCoords]}
                        strokeColor={colors.primary}
                        strokeWidth={3}
                        lineDashPattern={[5, 5]}
                    />
                </MapView>

                <LinearGradient
                    colors={['transparent', theme.isDarkMode ? 'rgba(3,11,26,0.8)' : 'rgba(255,255,255,0.8)']}
                    style={styles.overlayBottom}
                />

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
                                {status === 'Delivered' ? 'Colis Livré' : 'Attente du transporteur'}
                            </Text>
                        </GlassCard>
                    </View>
                )}
            </View>
        </View>
    );
};

const darkMapStyle = [
    { "elementType": "geometry", "stylers": [{ "color": "#242f3e" }] },
    { "elementType": "labels.text.fill", "stylers": [{ "color": "#746855" }] },
    { "elementType": "labels.text.stroke", "stylers": [{ "color": "#242f3e" }] },
    { "featureType": "administrative.locality", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
    { "featureType": "poi", "elementType": "labels.text.fill", "stylers": [{ "color": "#d59563" }] },
    { "featureType": "poi.park", "elementType": "geometry", "stylers": [{ "color": "#263c3f" }] },
    { "featureType": "poi.park", "elementType": "labels.text.fill", "stylers": [{ "color": "#6b9a76" }] },
    { "featureType": "road", "elementType": "geometry", "stylers": [{ "color": "#38414e" }] },
    { "featureType": "road", "elementType": "geometry.stroke", "stylers": [{ "color": "#212a37" }] },
    { "featureType": "road", "elementType": "labels.text.fill", "stylers": [{ "color": "#9ca5b3" }] },
    { "featureType": "road.highway", "elementType": "geometry", "stylers": [{ "color": "#746855" }] },
    { "featureType": "road.highway", "elementType": "geometry.stroke", "stylers": [{ "color": "#1f2835" }] },
    { "featureType": "road.highway", "elementType": "labels.text.fill", "stylers": [{ "color": "#f3d19c" }] }
];

const styles = StyleSheet.create({
    container: { height: 350, marginVertical: 10, borderRadius: 24, overflow: 'hidden' },
    mapWrapper: { flex: 1, borderWidth: 1, borderRadius: 24, overflow: 'hidden', position: 'relative' },
    map: { ...StyleSheet.absoluteFillObject },
    marker: { padding: 6, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
    transporterMarker: { padding: 8, borderRadius: 20, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 5, elevation: 8 },
    overlayBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 80 },
    statsOverlay: { position: 'absolute', bottom: 16, left: 16, right: 16, flexDirection: 'row', padding: 12, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'space-around' },
    statItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    statText: { fontSize: 12, fontWeight: '700' },
    divider: { width: 1, height: 15, backgroundColor: 'rgba(255,255,255,0.2)' },
    statusOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
    statusCard: { padding: 24, alignItems: 'center' }
});
