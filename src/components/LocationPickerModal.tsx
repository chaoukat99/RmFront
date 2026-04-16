import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { View, Text, StyleSheet, TouchableOpacity, Modal, TextInput, FlatList, ActivityIndicator } from 'react-native';
import { FontAwesome5 } from '@expo/vector-icons';
import { useTheme } from '../theme';
import { FALLBACK_COUNTRIES } from '../constants/fallbackLocations';

interface CountryData {
    country: string;
    cities: string[];
}

interface LocationPickerModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (country: string, city: string) => void;
    title: string;
}

const COUNTRY_TRANSLATIONS: Record<string, string> = {
    'Morocco': 'Maroc',
    'France': 'France',
    'Spain': 'Espagne',
    'Italy': 'Italie',
    'Belgium': 'Belgique',
    'Germany': 'Allemagne',
    'United Kingdom': 'Royaume-Uni',
    'Netherlands': 'Pays-Bas',
    'Switzerland': 'Suisse',
    'Portugal': 'Portugal',
    'Algeria': 'Algérie',
    'Tunisia': 'Tunisie',
    'Senegal': 'Sénégal',
    'Turkey': 'Turquie',
    'United States': 'États-Unis',
    'Canada': 'Canada',
    'Mauritania': 'Mauritanie',
    'Mali': 'Mali',
    'Luxembourg': 'Luxembourg',
    'United Arab Emirates': 'Émirats Arabes Unis',
    'Saudi Arabia': 'Arabie Saoudite',
};

const CITY_TRANSLATIONS: Record<string, string> = {
    'London': 'Londres',
    'Brussels': 'Bruxelles',
    'Geneva': 'Genève',
    'Antwerp': 'Anvers',
    'Ghent': 'Gand',
    'Bruges': 'Bruges',
    'Lucerne': 'Lucerne',
    'The Hague': 'La Haye',
    'Lisbon': 'Lisbonne',
    'Warsaw': 'Varsovie',
    'Prague': 'Prague',
    'Rome': 'Rome',
    'Milan': 'Milan',
    'Naples': 'Naples',
    'Venice': 'Venise',
    'Athens': 'Athènes',
    'Moscow': 'Moscou',
};

const getCountryName = (name: string) => COUNTRY_TRANSLATIONS[name] || name;
const getCityName = (name: string) => CITY_TRANSLATIONS[name] || name;

export const LocationPickerModal: React.FC<LocationPickerModalProps> = ({ visible, onClose, onSelect, title }) => {
    const theme = useTheme();
    const { colors } = theme;

    const [countriesData, setCountriesData] = useState<CountryData[]>([]);
    const [fetching, setFetching] = useState(false);
    const [localSearch, setLocalSearch] = useState('');
    const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);

    useEffect(() => {
        if (visible && countriesData.length === 0) {
            fetchCountries();
        }
    }, [visible]);

    useEffect(() => {
        if (!visible) {
            setLocalSearch('');
            setSelectedCountry(null);
        }
    }, [visible]);

    const fetchCountries = async () => {
        setFetching(true);
        try {
            const response = await axios.get('https://countriesnow.space/api/v0.1/countries', { timeout: 10000 });
            if (response.data && !response.data.error) {
                setCountriesData(response.data.data);
            } else {
                setCountriesData(FALLBACK_COUNTRIES);
            }
        } catch (error) {
            console.error('Error fetching countries:', error);
            // Fallback to local data if network fails
            setCountriesData(FALLBACK_COUNTRIES);
        } finally {
            setFetching(false);
        }
    };

    // Filter countries
    const filteredCountries = countriesData.filter(item =>
        getCountryName(item.country).toLowerCase().includes(localSearch.toLowerCase()) ||
        item.country.toLowerCase().includes(localSearch.toLowerCase())
    );

    // Filter cities if country is selected
    const filteredCities = selectedCountry
        ? selectedCountry.cities.filter((city: string) =>
            getCityName(city).toLowerCase().includes(localSearch.toLowerCase()) ||
            city.toLowerCase().includes(localSearch.toLowerCase())
        ).slice(0, 100)
        : [];

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.7)' }]}>
                <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                    <View style={styles.modalHeader}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {selectedCountry && (
                                <TouchableOpacity
                                    onPress={() => setSelectedCountry(null)}
                                    style={{ marginRight: 12, padding: 4 }}
                                >
                                    <FontAwesome5 name="arrow-left" size={16} color={colors.primary} />
                                </TouchableOpacity>
                            )}
                            <Text style={[theme.typography.h3, { color: colors.text }]}>
                                {selectedCountry ? `Villes: ${getCountryName(selectedCountry.country)}` : title}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={onClose}>
                            <FontAwesome5 name="times" size={20} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Just-in-time GPS notice — CNDP Art. 7 */}
                    <View style={[styles.gpsNotice, { backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }]}>
                        <FontAwesome5 name="map-marker-alt" size={13} color="#1E40AF" />
                        <Text style={styles.gpsNoticeText}>
                            <Text style={{ fontWeight: 'bold' }}>Pourquoi cette information ?</Text>
                            {' '}Votre zone géographique est utilisée uniquement pour la mise en relation avec des transporteurs ou des clients dans votre région. Aucune donnée GPS en temps réel n'est collectée ici.
                        </Text>
                    </View>

                    <View style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <FontAwesome5 name="search" size={14} color={colors.textMuted} />
                        <TextInput
                            style={[styles.searchInput, { color: colors.text }]}
                            placeholder={selectedCountry ? "Rechercher une ville..." : "Rechercher un pays..."}
                            placeholderTextColor={colors.textMuted}
                            value={localSearch}
                            onChangeText={setLocalSearch}
                        />
                    </View>

                    {fetching ? (
                        <View style={styles.loadingContainer}>
                            <ActivityIndicator size="large" color={colors.primary} />
                            <Text style={{ color: colors.textMuted, marginTop: 12 }}>Chargement des données...</Text>
                        </View>
                    ) : (
                        <FlatList
                            data={(selectedCountry ? filteredCities : filteredCountries) as any[]}
                            keyExtractor={(item, index) => typeof item === 'string' ? `${selectedCountry?.country}-${item}-${index}` : item.country}
                            renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={[styles.listItem, { borderBottomColor: colors.border }]}
                                            onPress={() => {
                                                if (selectedCountry) {
                                                    onSelect(getCountryName(selectedCountry.country), getCityName(item as string));
                                                } else {
                                                    setSelectedCountry(item as CountryData);
                                                    setLocalSearch(''); // Clear search when switching to cities
                                                }
                                            }}
                                        >
                                            <FontAwesome5
                                                name={selectedCountry ? "city" : "globe"}
                                                size={14}
                                                color={colors.primary}
                                                style={{ marginRight: 14 }}
                                            />
                                            <View style={{ flex: 1 }}>
                                                <Text style={{ color: colors.text, fontSize: 16 }}>
                                                    {selectedCountry ? getCityName(item as string) : getCountryName((item as CountryData).country)}
                                                </Text>
                                            </View>
                                    {!selectedCountry && (
                                        <FontAwesome5 name="chevron-right" size={12} color={colors.textMuted} style={{ marginLeft: 'auto' }} />
                                    )}
                                </TouchableOpacity>
                            )}
                            contentContainerStyle={{ paddingBottom: 20 }}
                            initialNumToRender={20}
                            maxToRenderPerBatch={20}
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: { flex: 1, justifyContent: 'flex-end' },
    modalContent: {
        height: '80%',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 46,
        borderRadius: 12,
        borderWidth: 1,
        paddingHorizontal: 16,
        marginBottom: 20,
    },
    searchInput: {
        flex: 1,
        marginLeft: 10,
        fontSize: 14,
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingBottom: 50,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 16,
        borderBottomWidth: 1,
    },
    gpsNotice: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 8,
        borderWidth: 1,
        borderRadius: 10,
        padding: 10,
        marginBottom: 12,
    },
    gpsNoticeText: {
        flex: 1,
        fontSize: 12,
        lineHeight: 17,
        color: '#1E3A5F',
    },
});
