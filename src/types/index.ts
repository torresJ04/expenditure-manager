export interface Category {
  id: number
  name: string
  color: string
  icon: string
  type: 'income' | 'expense'
  created_at?: string
}

export interface CreditCard {
  id: number
  name: string
  color: string
  closing_day: number
  due_day: number
  limit_amount: number
  created_at?: string
}

export interface BankAccount {
  id: number
  name: string
  bank_name: string
  color: string
  initial_balance: number
  created_at?: string
}

export type PaymentMethod = 'credit' | 'debit' | 'pix' | 'transfer' | 'boleto' | 'cash'
export type RecurrenceType = 'single' | 'recurring' | 'installment'
export type TransactionType = 'income' | 'expense'
export type RecurrenceFrequency = 'daily' | 'weekly' | 'monthly'

export interface Transaction {
  id: number
  description: string
  amount: number
  transaction_date: string
  category_id?: number
  type: TransactionType
  payment_method: PaymentMethod
  credit_card_id?: number
  bank_account_id?: number
  recurrence_type: RecurrenceType
  is_recurring_active: boolean
  installment_number?: number
  installment_total?: number
  parent_transaction_id?: number
  notes?: string
  created_at?: string
  
  // Advanced recurrence fields
  recurrence_frequency?: RecurrenceFrequency
  recurrence_interval?: number // Every N days/weeks/months
  recurrence_day_of_week?: number // 0=Sunday, 6=Saturday (for weekly)
  recurrence_days_of_month?: string // JSON array of days like "[1,15]" (for monthly multiple times)
  recurrence_end_date?: string // When to stop recurring
  
  // Joined fields
  category_name?: string
  category_color?: string
  credit_card_name?: string
  bank_account_name?: string
}

export interface DashboardData {
  transactions: Transaction[]
  totalIncome: number
  totalExpense: number
  balance: number
  byCategory: Array<{
    name: string
    color: string
    icon: string
    total: number
    type: TransactionType
  }>
}

export interface ExportData {
  categories: Category[]
  creditCards: CreditCard[]
  bankAccounts: BankAccount[]
  transactions: Transaction[]
  exportDate: string
}

