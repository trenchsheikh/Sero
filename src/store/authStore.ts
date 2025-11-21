import { create } from 'zustand';
import { useWalletStore } from './walletStore';
import { PersonProfileFormResult } from '../components/PersonProfileForm';

interface UserProfile extends PersonProfileFormResult {
  username: string;
}

interface AuthState {
  user: { username: string; profile?: UserProfile } | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  saveCurrentUserProfile: (profile: PersonProfileFormResult) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isLoading: false,
  
  login: async (username: string, password: string) => {
    set({ isLoading: true });
    
    // Simulate async operation
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    // Hardcoded credentials
    if (username === 'admin' && password === 'pass') {
      set({ user: { username }, isLoading: false });
      // Initialize wallet for the user
      useWalletStore.getState().initializeWallet(username);
    } else {
      set({ isLoading: false });
      throw new Error('Invalid credentials');
    }
  },
  
  logout: () => {
    set({ user: null });
  },
  
  saveCurrentUserProfile: (profile: PersonProfileFormResult) => {
    const currentUser = get().user;
    if (currentUser) {
      set({
        user: {
          ...currentUser,
          profile: {
            ...profile,
            username: currentUser.username,
          },
        },
      });
    }
  },
}));

