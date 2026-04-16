import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';
import { useAuthStore } from '../store/useAuthStore';
import { ChatbotFAB, ChatbotModal } from '../components';
import { ConsentBanner } from '../features/auth/ConsentBanner';

export const AppNavigator = () => {
    const { user } = useAuthStore();
    const [chatVisible, setChatVisible] = useState(false);

    return (
        <>
            <NavigationContainer>
                {user ? <MainNavigator /> : <AuthNavigator />}
            </NavigationContainer>

            {/* CNDP Consent Banner — shown only on first launch */}
            <ConsentBanner />

            {/* Global Chatbot for all spaces */}
            <ChatbotFAB onPress={() => setChatVisible(true)} />
            <ChatbotModal visible={chatVisible} onClose={() => setChatVisible(false)} />
        </>
    );
};
