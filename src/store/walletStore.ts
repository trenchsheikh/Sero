import { create } from 'zustand';

interface WalletState {
  balance: number; // in pounds
  transactions: Transaction[];
  topUp: (amount: number) => void;
  spend: (amount: number, description: string) => void;
  initializeWallet: (userId: string) => void;
}

interface Transaction {
  id: string;
  type: 'topup' | 'spend';
  amount: number;
  timestamp: string;
  description: string;
}

export const useWalletStore = create<WalletState>((set, get) => ({
  balance: 0,
  transactions: [],
  
  initializeWallet: (userId: string) => {
    set({
      balance: 25.00, // Starting balance in pounds
      transactions: [
        {
          id: '1',
          type: 'topup',
          amount: 25.00,
          timestamp: new Date().toISOString(),
          description: 'Welcome bonus',
        },
      ],
    });
  },
  
  topUp: (amount: number) => {
    const currentBalance = get().balance;
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'topup',
      amount,
      timestamp: new Date().toISOString(),
      description: `Top-up of £${amount.toFixed(2)}`,
    };
    
    set({
      balance: currentBalance + amount,
      transactions: [newTransaction, ...get().transactions],
    });
  },
  
  spend: (amount: number, description: string) => {
    const currentBalance = get().balance;
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      type: 'spend',
      amount: -amount,
      timestamp: new Date().toISOString(),
      description,
    };
    
    set({
      balance: currentBalance - amount,
      transactions: [newTransaction, ...get().transactions],
    });
  },
}));

