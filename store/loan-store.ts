import { create } from 'zustand';
import { LoanEntry, InterestRate, generateId, calculateInterest, parseDate } from '@/utils/interest-calculator';

interface LoanStore {
  loans: LoanEntry[];
  addLoan: (name: string, principal: number, rate: InterestRate, startDate: string, endDate?: string) => void;
  removeLoan: (id: string) => void;
  clearAllLoans: () => void;
  getTotalInterest: () => number;
  getTotalPrincipal: () => number;
}

export const useLoanStore = create<LoanStore>((set, get) => ({
  loans: [],
  
  addLoan: (name, principal, rate, startDate, endDate) => {
    const newLoan: LoanEntry = {
      id: generateId(),
      name: name.trim() || 'Unnamed',
      principal,
      rate,
      startDate,
      endDate: endDate || undefined,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ loans: [...state.loans, newLoan] }));
  },
  
  removeLoan: (id) => {
    set((state) => ({ loans: state.loans.filter((loan) => loan.id !== id) }));
  },
  
  clearAllLoans: () => {
    set({ loans: [] });
  },
  
  getTotalInterest: () => {
    const { loans } = get();
    return loans.reduce((total, loan) => {
      const endDate = loan.endDate ? parseDate(loan.endDate) ?? new Date() : new Date();
      const calc = calculateInterest(loan.principal, loan.rate, loan.startDate, endDate);
      return total + calc.totalInterest;
    }, 0);
  },
  
  getTotalPrincipal: () => {
    const { loans } = get();
    return loans.reduce((total, loan) => total + loan.principal, 0);
  },
}));
