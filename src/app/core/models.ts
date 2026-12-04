// Shapes returned by secure-payments-api. Money arrives as JSON numbers with two decimals.

export interface TokenResponse {
  accessToken: string;
  tokenType: string;
  expiresAt: string;
}

export interface Profile {
  email: string;
  fullName: string;
  role: 'USER' | 'ADMIN';
  accountNumber: string;
  currency: string;
  balance: number;
}

export type JournalType = 'DEPOSIT' | 'TRANSFER' | 'WITHDRAWAL';

export interface StatementLine {
  transactionId: string;
  type: JournalType;
  direction: 'DEBIT' | 'CREDIT';
  amount: number;
  balanceAfter: number;
  description: string | null;
  createdAt: string;
}

export interface PaymentResponse {
  transactionId: string;
  type: JournalType;
  amount: number;
  counterpartyAccount: string | null;
  walletBalanceAfter: number;
  createdAt: string;
  replayed: boolean;
}

export type PaymentMode = 'deposit' | 'transfer' | 'withdraw';
