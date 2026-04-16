import { useEffect, useState, useRef } from 'react';
import * as Location from 'expo-location';
import { useDeliveryStore } from '../store/useDeliveryStore';
import api from '../services/api';

export const useLocationTracking = (deliveryId: string | undefined, isActive: boolean) => {
    const { updateLocation } = useDeliveryStore();
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const subscriptionRef = useRef<Location.LocationSubscription | null>(null);

    useEffect(() => {
        if (!deliveryId || !isActive) {
            if (subscriptionRef.current) {
                subscriptionRef.current.remove();
                subscriptionRef.current = null;
            }
            return;
        }

        (async () => {
            // Check current status
            const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
            
            if (existingStatus !== 'granted') {
                // Just-in-time explanation (Loi 09-08 / CNDP)
                const proceed = await new Promise((resolve) => {
                    import('react-native').then(({ Alert }) => {
                        Alert.alert(
                            'Suivi en temps réel',
                            'Pour assurer la sécurité du colis et informer le client de l\'avancement, RM TAWSSIL a besoin de votre position GPS pendant la durée de la livraison. Ces données ne sont partagées qu\'avec l\'expéditeur concerné et sont supprimées après la livraison.',
                            [
                                { text: 'Refuser', onPress: () => resolve(false), style: 'cancel' },
                                { text: 'Accepter & Continuer', onPress: () => resolve(true) }
                            ]
                        );
                    });
                });

                if (!proceed) {
                    setErrorMsg('Suivi refusé par l\'utilisateur');
                    return;
                }
            }

            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }

            // Start watching location
            subscriptionRef.current = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.Balanced,
                    timeInterval: 10000, // Reduced frequency for battery/privacy
                    distanceInterval: 50,
                },
                (location) => {
                    const { latitude, longitude } = location.coords;
                    updateLocation(deliveryId, latitude, longitude);
                    
                    // Send to backend
                    api.patch(`/deliveries/${deliveryId}/location`, { latitude, longitude })
                        .catch(err => console.log('Location update api err:', err));
                }
            );
        })();

        return () => {
            if (subscriptionRef.current) {
                subscriptionRef.current.remove();
            }
        };
    }, [deliveryId, isActive]);

    return { errorMsg };
};
