import { create } from 'zustand';
import { Moment, MomentInput } from '../types';

interface MomentsState {
  moments: Moment[];
  addMoment: (moment: MomentInput) => void;
  getMomentsByPerson: (personId: string) => Moment[];
  deleteMoment: (id: string) => void;
}

export const useMomentsStore = create<MomentsState>((set, get) => ({
  moments: [],
  
  addMoment: (momentInput: MomentInput) => {
    const newMoment: Moment = {
      ...momentInput,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ moments: [...state.moments, newMoment] }));
  },
  
  getMomentsByPerson: (personId: string) => {
    return get().moments.filter((m) => m.personId === personId);
  },
  
  deleteMoment: (id: string) => {
    set((state) => ({
      moments: state.moments.filter((m) => m.id !== id),
    }));
  },
}));

