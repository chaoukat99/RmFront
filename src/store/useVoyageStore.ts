import { create } from 'zustand';

export interface Voyage {
    id: string;
    transporterId: string;
    fromCountry: string;
    fromCity: string;
    toCountry: string;
    toCity: string;
    departureDate: string;
    arrivalDate: string;
    pricePerKg?: number;
    status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
}

interface VoyageStore {
    voyages: Voyage[];
    addVoyage: (voyage: Voyage) => void;
    updateVoyage: (id: string, updates: Partial<Voyage>) => void;
    removeVoyage: (id: string) => void;
    setVoyages: (voyages: Voyage[]) => void;
}

export const useVoyageStore = create<VoyageStore>((set) => ({
    voyages: [],
    addVoyage: (v) => set((state) => ({ voyages: [v, ...state.voyages] })),
    updateVoyage: (id, updates) => set((state) => ({
        voyages: state.voyages.map(v => v.id === id ? { ...v, ...updates } : v)
    })),
    removeVoyage: (id) => set((state) => ({
        voyages: state.voyages.filter(v => v.id !== id)
    })),
    setVoyages: (v) => set({ voyages: v }),
}));
