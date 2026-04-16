import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../theme';
import { useAuthStore } from '../store/useAuthStore';

export const LegalFooter = () => {
    const theme = useTheme();
    const { colors } = theme;
    const navigation = useNavigation<any>();
    const { user } = useAuthStore();

    const handlePress = () => {
        if (user) {
            // Logged in: Go to Profile tab -> LegalNotice screen
            navigation.navigate('Profile', { screen: 'LegalNotice' });
        } else {
            // Not logged in: Go to LegalNotice available in AuthNavigator
            navigation.navigate('LegalNotice');
        }
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity 
                onPress={handlePress}
                style={styles.link}
            >
                <Text style={[styles.text, { color: colors.textMuted }]}>
                    RM TAWSSIL © {new Date().getFullYear()} • 
                    <Text style={{ color: colors.primary, fontWeight: '600' }}> Mentions Légales</Text>
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        paddingVertical: 15,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.8,
    },
    link: {
        padding: 5,
    },
    text: {
        fontSize: 10,
        letterSpacing: 0.5,
        textAlign: 'center',
    },
});
