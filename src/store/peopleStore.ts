import { create } from 'zustand';
import { Person, PersonInput } from '../types';

interface PeopleState {
  people: Person[];
  addPerson: (person: PersonInput) => void;
  updatePerson: (id: string, updates: Partial<Person>) => void;
  deletePerson: (id: string) => void;
  getPerson: (id: string) => Person | undefined;
}

export const usePeopleStore = create<PeopleState>((set, get) => ({
  people: [],
  
  addPerson: (personInput: PersonInput) => {
    const newPerson: Person = {
      ...personInput,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ people: [...state.people, newPerson] }));
  },
  
  updatePerson: (id: string, updates: Partial<Person>) => {
    set((state) => ({
      people: state.people.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  },
  
  deletePerson: (id: string) => {
    set((state) => ({
      people: state.people.filter((p) => p.id !== id),
    }));
  },
  
  getPerson: (id: string) => {
    return get().people.find((p) => p.id === id);
  },
}));

