/**
 * Interest Calculator Utility Functions
 * Calculates interest at custom percentage rates (1-100% per month)
 */

export type InterestRate = number; // 1-100 representing percentage per month

export interface LoanEntry {
  id: string;
  name: string;
  principal: number;
  rate: InterestRate;
  startDate: string; // ISO date string
  endDate?: string; // Optional end date, if not set uses current date
  createdAt: string;
}

export interface InterestCalculation {
  principal: number;
  rate: InterestRate;
  months: number;
  days: number;
  totalDays: number;
  monthlyInterest: number;
  totalInterest: number;
  totalAmount: number;
}

/**
 * Calculate the difference between two dates in months and remaining days
 */
export function calculateDateDifference(startDate: Date, endDate: Date): { months: number; days: number; totalDays: number } {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Ensure we're working with date-only (no time component)
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  
  const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  
  if (totalDays <= 0) {
    return { months: 0, days: 0, totalDays: 0 };
  }
  
  // Calculate months difference
  let months = (end.getFullYear() - start.getFullYear()) * 12;
  months += end.getMonth() - start.getMonth();
  
  // Adjust for day of month
  const tempDate = new Date(start);
  tempDate.setMonth(tempDate.getMonth() + months);
  
  if (tempDate > end) {
    months--;
    tempDate.setMonth(tempDate.getMonth() - 1);
  }
  
  // Calculate remaining days after full months
  const remainingDays = Math.floor((end.getTime() - tempDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return {
    months: Math.max(0, months),
    days: Math.max(0, remainingDays),
    totalDays
  };
}

/**
 * Parse date string safely - handles YYYY-MM-DD format
 */
export function parseDate(dateString: string): Date | null {
  if (!dateString) return null;
  
  // Try parsing as YYYY-MM-DD
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Months are 0-indexed
    const day = parseInt(parts[2], 10);
    
    if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
      const date = new Date(year, month, day);
      if (!isNaN(date.getTime())) {
        return date;
      }
    }
  }
  
  // Fallback to standard parsing
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

/**
 * Calculate interest for a loan
 * Rate 1 = 1% per month (₹1 per ₹100)
 * Rate 2 = 2% per month (₹2 per ₹100)
 */
export function calculateInterest(
  principal: number,
  rate: InterestRate,
  startDate: string,
  endDate: Date = new Date()
): InterestCalculation {
  const start = parseDate(startDate);
  
  // Handle invalid date
  if (!start) {
    return {
      principal,
      rate,
      months: 0,
      days: 0,
      totalDays: 0,
      monthlyInterest: Math.round(principal * (rate / 100)),
      totalInterest: 0,
      totalAmount: principal
    };
  }
  
  const { months, days, totalDays } = calculateDateDifference(start, endDate);
  
  // Monthly interest rate as decimal
  const monthlyRate = rate / 100;
  
  // Calculate interest for full months
  const fullMonthsInterest = principal * monthlyRate * months;
  
  // Calculate pro-rata interest for remaining days (assuming 30 days per month)
  const dailyRate = monthlyRate / 30;
  const partialMonthInterest = principal * dailyRate * days;
  
  const totalInterest = Math.round(fullMonthsInterest + partialMonthInterest);
  const monthlyInterest = Math.round(principal * monthlyRate);
  
  return {
    principal,
    rate,
    months,
    days,
    totalDays,
    monthlyInterest,
    totalInterest,
    totalAmount: principal + totalInterest
  };
}

/**
 * Format number as Indian Rupees
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format date in readable format
 */
export function formatDate(dateString: string): string {
  const date = parseDate(dateString);
  if (!date) return 'Invalid Date';
  
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Generate unique ID
 */
export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
}
