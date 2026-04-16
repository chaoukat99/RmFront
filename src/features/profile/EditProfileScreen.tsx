import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    TextInput, Alert, ActivityIndicator, Switch
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton } from '../../components';
import { useTheme } from '../../theme';
import { useAuthStore } from '../../store/useAuthStore';
import api from '../../services/api';

export const EditProfileScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    const { user, login } = useAuthStore();

    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [address, setAddress] = useState(user?.address || '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        if (!name.trim()) {
            Alert.alert('Erreur', 'Le nom est obligatoire.');
            return;
        }
        try {
            setLoading(true);
            const { data } = await api.patch('/auth/profile', { name, phone, address });
            // Update local store
            if (user) login({ ...user, name, phone, address }, '');
            Alert.alert('Succès', 'Votre profil a été mis à jour.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (err: any) {
            Alert.alert('Erreur', err.response?.data?.error || 'Une erreur est survenue.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <LinearGradient
                colors={theme.isDarkMode ? ['#030B1A', '#0F172A'] : ['#03234c', '#1E40AF']}
                style={styles.header}
            >
                <SafeAreaView edges={['top']}>
                    <View style={styles.headerTop}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <FontAwesome5 name="arrow-left" size={16} color="#fff" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>Modifier le profil</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <GlassCard style={styles.card}>
                    <View style={styles.infoNote}>
                        <FontAwesome5 name="info-circle" size={14} color={colors.primary} />
                        <Text style={[styles.infoNoteText, { color: colors.textSecondary }]}>
                            Droit de rectification (CNDP Loi 09-08). Vos données sont mises à jour immédiatement.
                        </Text>
                    </View>

                    <Text style={[styles.label, { color: colors.text }]}>Nom complet *</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={name}
                        onChangeText={setName}
                        placeholder="Votre nom complet"
                        placeholderTextColor={colors.textMuted}
                    />

                    <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Email</Text>
                    <View style={[styles.input, styles.disabledInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
                        <Text style={[{ color: colors.textMuted }]}>{user?.email}</Text>
                        <FontAwesome5 name="lock" size={12} color={colors.textMuted} />
                    </View>
                    <Text style={[styles.hint, { color: colors.textMuted }]}>L'email ne peut pas être modifié directement. Contactez le support.</Text>

                    <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Téléphone</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={phone}
                        onChangeText={setPhone}
                        placeholder="+212 6 XX XX XX XX"
                        placeholderTextColor={colors.textMuted}
                        keyboardType="phone-pad"
                    />

                    <Text style={[styles.label, { color: colors.text, marginTop: 16 }]}>Adresse</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        value={address}
                        onChangeText={setAddress}
                        placeholder="Votre adresse"
                        placeholderTextColor={colors.textMuted}
                    />

                    <View style={{ marginTop: 28 }}>
                        <GlowingButton title="Enregistrer les modifications" onPress={handleSave} isLoading={loading} />
                    </View>
                </GlassCard>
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
    content: { padding: 16, paddingBottom: 40 },
    card: { padding: 20 },
    infoNote: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(30,64,175,0.06)', borderRadius: 10, padding: 12, marginBottom: 20 },
    infoNoteText: { flex: 1, fontSize: 12, lineHeight: 18 },
    label: { fontSize: 13, fontWeight: '700', marginBottom: 8 },
    input: { height: 50, borderRadius: 12, borderWidth: 1, paddingHorizontal: 15, fontSize: 15 },
    disabledInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 15 },
    hint: { fontSize: 11, marginTop: 4 },
});
