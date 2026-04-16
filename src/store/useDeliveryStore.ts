import { create } from 'zustand';

interface DeliveryStore {
    deliveries: any[];
    addDelivery: (delivery: any) => void;
    removeDelivery: (id: string) => void;
    updateStatus: (id: string, status: string) => void;
    updatePickupStatus: (id: string, pickupStatus: string) => void;
    updateLocation: (id: string, latitude: number, longitude: number) => void;
    setDeliveries: (deliveries: any[]) => void;
}

export const useDeliveryStore = create<DeliveryStore>((set) => ({
    deliveries: [],
    addDelivery: (d) => set((state) => ({ deliveries: [d, ...state.deliveries] })),
    removeDelivery: (id) => set((state) => ({
        deliveries: state.deliveries.filter(d => d.id !== id)
    })),
    updateStatus: (id, status) => set((state) => ({
        deliveries: state.deliveries.map(d => d.id === id ? { ...d, status } : d)
    })),
    updatePickupStatus: (id, pickupStatus) => set((state) => ({
        deliveries: state.deliveries.map(d => d.id === id ? { ...d, pickupStatus } : d)
    })),
    updateLocation: (id, latitude, longitude) => set((state) => ({
        deliveries: state.deliveries.map(d =>
            d.id === id ? { ...d, currentLocation: { latitude, longitude } } : d
        )
    })),
    setDeliveries: (d) => set({ deliveries: d }),
}));
