import { contextBridge, ipcRenderer } from 'electron'

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPath: (name: string) => ipcRenderer.invoke('app:getPath', name),
  
  // Database operations
  db: {
    // Categories
    getCategories: () => ipcRenderer.invoke('db:getCategories'),
    createCategory: (category: any) => ipcRenderer.invoke('db:createCategory', category),
    updateCategory: (id: number, category: any) => ipcRenderer.invoke('db:updateCategory', id, category),
    deleteCategory: (id: number) => ipcRenderer.invoke('db:deleteCategory', id),
    
    // Credit Cards
    getCreditCards: () => ipcRenderer.invoke('db:getCreditCards'),
    createCreditCard: (card: any) => ipcRenderer.invoke('db:createCreditCard', card),
    updateCreditCard: (id: number, card: any) => ipcRenderer.invoke('db:updateCreditCard', id, card),
    deleteCreditCard: (id: number) => ipcRenderer.invoke('db:deleteCreditCard', id),
    
    // Bank Accounts
    getBankAccounts: () => ipcRenderer.invoke('db:getBankAccounts'),
    createBankAccount: (account: any) => ipcRenderer.invoke('db:createBankAccount', account),
    updateBankAccount: (id: number, account: any) => ipcRenderer.invoke('db:updateBankAccount', id, account),
    deleteBankAccount: (id: number) => ipcRenderer.invoke('db:deleteBankAccount', id),
    
    // Transactions
    getTransactions: (filters?: any) => ipcRenderer.invoke('db:getTransactions', filters),
    createTransaction: (transaction: any) => ipcRenderer.invoke('db:createTransaction', transaction),
    updateTransaction: (id: number, transaction: any) => ipcRenderer.invoke('db:updateTransaction', id, transaction),
    deleteTransaction: (id: number) => ipcRenderer.invoke('db:deleteTransaction', id),
    stopRecurring: (id: number) => ipcRenderer.invoke('db:stopRecurring', id),
    generateRecurringTransactions: () => ipcRenderer.invoke('db:generateRecurringTransactions'),
    
    // Dashboard data
    getDashboardData: (year: number, month: number) => ipcRenderer.invoke('db:getDashboardData', year, month),
    
    // Import/Export
    exportData: () => ipcRenderer.invoke('db:exportData'),
    importData: (data: any) => ipcRenderer.invoke('db:importData', data),
  }
})

// Type definitions for TypeScript
export interface ElectronAPI {
  getVersion: () => Promise<string>
  getPath: (name: string) => Promise<string>
  db: {
    getCategories: () => Promise<any[]>
    createCategory: (category: any) => Promise<any>
    updateCategory: (id: number, category: any) => Promise<void>
    deleteCategory: (id: number) => Promise<void>
    getCreditCards: () => Promise<any[]>
    createCreditCard: (card: any) => Promise<any>
    updateCreditCard: (id: number, card: any) => Promise<void>
    deleteCreditCard: (id: number) => Promise<void>
    getBankAccounts: () => Promise<any[]>
    createBankAccount: (account: any) => Promise<any>
    updateBankAccount: (id: number, account: any) => Promise<void>
    deleteBankAccount: (id: number) => Promise<void>
    getTransactions: (filters?: any) => Promise<any[]>
    createTransaction: (transaction: any) => Promise<any>
    updateTransaction: (id: number, transaction: any) => Promise<void>
    deleteTransaction: (id: number) => Promise<void>
    stopRecurring: (id: number) => Promise<void>
    generateRecurringTransactions: () => Promise<{ generatedCount: number }>
    getDashboardData: (year: number, month: number) => Promise<any>
    exportData: () => Promise<any>
    importData: (data: any) => Promise<void>
  }
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

