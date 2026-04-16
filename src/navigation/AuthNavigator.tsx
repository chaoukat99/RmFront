import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LandingScreen } from '../features/auth/LandingScreen';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { LegalNoticeScreen } from '../features/profile/LegalNoticeScreen';
import { TermsScreen } from '../features/profile/TermsScreen';
import { PrivacyScreen } from '../features/profile/PrivacyScreen';
import { TransporterTermsScreen } from '../features/profile/TransporterTermsScreen';

const Stack = createNativeStackNavigator();

export const AuthNavigator = () => {
    return (
        <Stack.Navigator initialRouteName="Landing" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="LegalNotice" component={LegalNoticeScreen} />
            <Stack.Screen name="Terms" component={TermsScreen} />
            <Stack.Screen name="TransporterTerms" component={TransporterTermsScreen} />
            <Stack.Screen name="Privacy" component={PrivacyScreen} />
        </Stack.Navigator>
    );
};
