import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassCard, GlowingButton } from '../../components';
import { useTheme } from '../../theme';
import api from '../../services/api';

export const ReportProblemScreen = ({ navigation }: any) => {
    const theme = useTheme();
    const { colors } = theme;
    
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!subject.trim() || !description.trim()) {
            Alert.alert('Erreur', 'Veuillez remplir tous les champs');
            return;
        }

        try {
            setLoading(true);
            await api.post('/support', { subject, description });
            Alert.alert(
                'Succès', 
                'Votre ticket a été envoyé. Notre équipe vous répondra dans les plus brefs délais.',
                [{ text: 'OK', onPress: () => navigation.goBack() }]
            );
        } catch (err: any) {
            Alert.alert('Erreur', err.response?.data?.error || 'Une erreur est survenue');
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
                        <Text style={styles.headerTitle}>Signaler un problème</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={[styles.instruction, { color: colors.textSecondary }]}>
                    Un problème technique ? Une question sur votre livraison ? Décrivez votre situation et nous vous aiderons.
                </Text>

                <GlassCard style={styles.card}>
                    <Text style={[styles.label, { color: colors.text }]}>Sujet</Text>
                    <TextInput
                        style={[styles.input, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        placeholder="Ex: Bagage endommagé, Problème de paiement..."
                        placeholderTextColor={colors.textMuted}
                        value={subject}
                        onChangeText={setSubject}
                    />

                    <Text style={[styles.label, { color: colors.text, marginTop: 20 }]}>Description détaillée</Text>
                    <TextInput
                        style={[styles.textArea, { backgroundColor: colors.card, color: colors.text, borderColor: colors.border }]}
                        placeholder="Décrivez précisément votre problème ici..."
                        placeholderTextColor={colors.textMuted}
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={6}
                        textAlignVertical="top"
                    />

                    <View style={{ marginTop: 30 }}>
                        <GlowingButton 
                            title="Envoyer le ticket" 
                            onPress={handleSubmit} 
                            isLoading={loading}
                        />
                    </View>
                </GlassCard>

                <View style={styles.infoBox}>
                    <FontAwesome5 name="info-circle" size={16} color={colors.primary} />
                    <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                        Vous recevrez une notification dès qu'un administrateur répondra à votre demande.
                    </Text>
                </View>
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
    content: { padding: 16 },
    instruction: { fontSize: 14, marginBottom: 20, textAlign: 'center', lineHeight: 20 },
    card: { padding: 20 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
    input: { height: 50, borderRadius: 12, borderWidth: 1, paddingHorizontal: 15, fontSize: 15 },
    textArea: { height: 150, borderRadius: 12, borderWidth: 1, paddingHorizontal: 15, paddingVertical: 12, fontSize: 15 },
    infoBox: { flexDirection: 'row', alignItems: 'center', marginTop: 30, paddingHorizontal: 10 },
    infoText: { flex: 1, marginLeft: 12, fontSize: 13, lineHeight: 18 },
});
