import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuthStore } from '../store/useAuthStore';
import { useTheme } from '../theme';

// Client Screens
import { ClientHome } from '../features/client/ClientHome';
import { ClientDeliveries } from '../features/client/ClientDeliveries';
import { ClientCreateDelivery } from '../features/client/ClientCreateDelivery';
import { NotificationsScreen } from '../features/client/NotificationsScreen';

// Transporter Screens
import { TransporterDashboard } from '../features/transporter/TransporterDashboard';
import { TransporterRoutes } from '../features/transporter/TransporterRoutes';
import { TransporterDetail } from '../features/transporter/TransporterDetail';
import { AddVoyageScreen } from '../features/transporter/AddVoyageScreen';
import { TrajectoriesScreen } from '../features/transporter/TrajectoriesScreen';
import { TransporterPickups } from '../features/transporter/TransporterPickups';
import { PickupDetailScreen } from '../features/transporter/PickupDetailScreen';
import { SubscriptionScreen } from '../features/transporter/SubscriptionScreen';

// Admin Screens
import { AdminDashboard } from '../features/admin/AdminDashboard';

// Profile
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { LegalNoticeScreen } from '../features/profile/LegalNoticeScreen';
import { TermsScreen } from '../features/profile/TermsScreen';
import { PrivacyScreen } from '../features/profile/PrivacyScreen';
import { TransporterTermsScreen } from '../features/profile/TransporterTermsScreen';
import { ReportProblemScreen } from '../features/profile/ReportProblemScreen';
import { EditProfileScreen } from '../features/profile/EditProfileScreen';
import { NotificationPreferencesScreen } from '../features/profile/NotificationPreferencesScreen';
import { DataExportScreen } from '../features/profile/DataExportScreen';

// Delivery & Chat
import { DeliveryDetailsScreen } from '../features/delivery/DeliveryDetailsScreen';
import { ChatScreen } from '../features/chat/ChatScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Stacks for nested navigation
const HomeStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="HomeMain" component={ClientHome} />
        <Stack.Screen name="TransporterDetail" component={TransporterDetail} />
        <Stack.Screen name="CreateDelivery" component={ClientCreateDelivery} />
        <Stack.Screen name="Notifications" component={NotificationsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
);

const DeliveryStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="DeliveriesList" component={ClientDeliveries} />
        <Stack.Screen name="DeliveryDetails" component={DeliveryDetailsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
);

const TransporterRouteStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="RoutesList" component={TransporterRoutes} />
        <Stack.Screen name="AddVoyage" component={AddVoyageScreen} />
        <Stack.Screen name="Trajectories" component={TrajectoriesScreen} />
        <Stack.Screen name="DeliveryDetails" component={DeliveryDetailsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
);


const PickupStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="PickupsList" component={TransporterPickups} />
        <Stack.Screen name="PickupDetail" component={PickupDetailScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
);

const ProfileStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="ProfileMain" component={ProfileScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
        <Stack.Screen name="LegalNotice" component={LegalNoticeScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="TransporterTerms" component={TransporterTermsScreen} />
        <Stack.Screen name="Privacy" component={PrivacyScreen} />
        <Stack.Screen name="ReportProblem" component={ReportProblemScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="NotificationPrefs" component={NotificationPreferencesScreen} />
        <Stack.Screen name="DataExport" component={DataExportScreen} />
    </Stack.Navigator>
);


export const MainNavigator = () => {
    const { user } = useAuthStore();
    const theme = useTheme();
    const { colors } = theme;

    if (!user) return null;

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    height: 65,
                    paddingBottom: 10,
                    paddingTop: 8,
                    borderTopWidth: 1,
                    elevation: 10,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: -2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '700',
                    marginTop: 4,
                },
                tabBarIcon: ({ color, size, focused }) => {
                    let iconName = 'home';
                    if (route.name === 'Home' || route.name === 'Dashboard' || route.name === 'Admin') iconName = 'th-large';
                    if (route.name === 'My Demandes' || route.name === 'My Routes') iconName = 'box';
                    if (route.name === 'Publier Demande') iconName = 'paper-plane';
                    if (route.name === 'Ramassages') iconName = 'box-open';
                    if (route.name === 'Profile') iconName = 'user-circle';

                    return (
                        <View style={focused ? [styles.activeIconWrap, { backgroundColor: colors.primary + '15' }] : null}>
                            <FontAwesome5 name={iconName} size={focused ? 18 : 17} color={color} />
                        </View>
                    );
                },
            })}
        >
            {user.role === 'client' && (
                <>
                    <Tab.Screen name="Home" component={HomeStack} options={{ title: 'Accueil' }} />
                    <Tab.Screen name="Publier Demande" component={ClientCreateDelivery} options={{ title: 'Publier' }} />
                    <Tab.Screen name="My Demandes" component={DeliveryStack} options={{ title: 'Mes Demandes' }} />
                    <Tab.Screen name="Profile" component={ProfileStack} options={{ title: 'Profil' }} />
                </>
            )}

            {user.role === 'transporter' && (
                <>
                    <Tab.Screen name="Dashboard" component={TransporterDashboard} options={{ title: 'Feed' }} />
                    <Tab.Screen name="Ramassages" component={PickupStack} options={{ title: 'Collect' }} />
                    <Tab.Screen name="My Routes" component={TransporterRouteStack} options={{ title: 'Trips' }} />
                    <Tab.Screen name="Profile" component={ProfileStack} options={{ title: 'Account' }} />
                </>
            )}


            {user.role === 'admin' && (
                <>
                    <Tab.Screen name="Admin" component={AdminDashboard} options={{ title: 'Admin' }} />
                    <Tab.Screen name="Profile" component={ProfileStack} options={{ title: 'Account' }} />
                </>
            )}
        </Tab.Navigator>
    );
};

const styles = StyleSheet.create({
    activeIconWrap: {
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    }
});
