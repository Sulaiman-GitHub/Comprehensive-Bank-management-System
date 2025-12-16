
export interface User {
  id: string;
  name: string;
  role: 'RETAIL' | 'CORPORATE' | 'ADMIN';
  email: string;
  lastLogin: string;
}

export interface Account {
  id: string;
  accountNumber: string;
  type: 'SAVINGS' | 'CHECKING' | 'LOAN' | 'INVESTMENT';
  balance: number;
  currency: string;
  status: 'ACTIVE' | 'FROZEN';
  name: string;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'DEBIT' | 'CREDIT';
  status: 'COMPLETED' | 'PENDING' | 'FAILED';
  accountId: string;
  counterparty?: string;
}

export interface Card {
  id: string;
  maskedNumber: string;
  expiry: string;
  cvv: string;
  holder: string;
  type: 'VISA' | 'MASTERCARD';
  category: 'DEBIT' | 'CREDIT';
  status: 'ACTIVE' | 'FROZEN';
  limit: number;
  spent: number;
  linkedAccountId: string;
}

// Initial Mock Data
export const MOCK_USER: User = {
  id: 'u-123',
  name: 'Alexander Sterling',
  role: 'CORPORATE',
  email: 'a.sterling@enterprise.com',
  lastLogin: new Date().toISOString(),
};

export const INITIAL_ACCOUNTS: Account[] = [
  {
    id: 'a-1',
    accountNumber: '4001-2839-1102',
    type: 'CHECKING',
    balance: 124500.50,
    currency: 'USD',
    status: 'ACTIVE',
    name: 'Operating Account'
  },
  {
    id: 'a-2',
    accountNumber: '8839-1102-3344',
    type: 'SAVINGS',
    balance: 2500000.00,
    currency: 'USD',
    status: 'ACTIVE',
    name: 'Corporate Reserves'
  },
  {
    id: 'a-3',
    accountNumber: 'LN-9928-11',
    type: 'LOAN',
    balance: -500000.00,
    currency: 'USD',
    status: 'ACTIVE',
    name: 'Expansion Loan'
  }
];

export const INITIAL_CARDS: Card[] = [
  {
    id: 'c-1',
    maskedNumber: '4532 •••• •••• 9921',
    expiry: '12/26',
    cvv: '123',
    holder: 'ALEXANDER STERLING',
    type: 'VISA',
    category: 'CREDIT',
    status: 'ACTIVE',
    limit: 50000,
    spent: 12450,
    linkedAccountId: 'a-1'
  },
  {
    id: 'c-2',
    maskedNumber: '5311 •••• •••• 2241',
    expiry: '09/25',
    cvv: '882',
    holder: 'ALEXANDER STERLING',
    type: 'MASTERCARD',
    category: 'DEBIT',
    status: 'ACTIVE',
    limit: 10000,
    spent: 450,
    linkedAccountId: 'a-1'
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-101',
    date: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    description: 'Vendor Payment: AWS Web Services',
    amount: 1450.20,
    type: 'DEBIT',
    status: 'COMPLETED',
    accountId: 'a-1'
  },
  {
    id: 'tx-102',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    description: 'Incoming Wire: Client Invoice #992',
    amount: 45000.00,
    type: 'CREDIT',
    status: 'COMPLETED',
    accountId: 'a-1'
  },
  {
    id: 'tx-103',
    date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    description: 'Loan Interest Payment',
    amount: 2500.00,
    type: 'DEBIT',
    status: 'COMPLETED',
    accountId: 'a-1'
  }
];
