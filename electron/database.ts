import { app, ipcMain } from 'electron'
import path from 'path'
import fs from 'fs'
import initSqlJs, { Database } from 'sql.js'

let db: Database

export async function setupDatabase() {
  const SQL = await initSqlJs()
  const userDataPath = app.getPath('userData')
  const dbPath = path.join(userDataPath, 'expenditure-manager.db')
  
  // Ensure directory exists
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true })
  }

  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }

  // Create tables
  createTables()
  
  // Save database periodically
  setInterval(() => {
    saveDatabase(dbPath)
  }, 30000) // Save every 30 seconds

  // Save on app exit
  app.on('before-quit', () => {
    saveDatabase(dbPath)
  })
  
  // Setup IPC handlers
  setupIpcHandlers()
}

function saveDatabase(dbPath: string) {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

function createTables() {
  // Categories table
  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      icon TEXT,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Credit Cards table
  db.run(`
    CREATE TABLE IF NOT EXISTS credit_cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color TEXT NOT NULL,
      closing_day INTEGER NOT NULL CHECK(closing_day >= 1 AND closing_day <= 31),
      due_day INTEGER NOT NULL CHECK(due_day >= 1 AND due_day <= 31),
      limit_amount REAL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Bank Accounts table
  db.run(`
    CREATE TABLE IF NOT EXISTS bank_accounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      bank_name TEXT NOT NULL,
      color TEXT NOT NULL,
      initial_balance REAL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Transactions table
  db.run(`
    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      description TEXT NOT NULL,
      amount REAL NOT NULL,
      transaction_date TEXT NOT NULL,
      category_id INTEGER,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      payment_method TEXT NOT NULL CHECK(payment_method IN ('credit', 'debit', 'pix', 'transfer', 'boleto', 'cash')),
      
      credit_card_id INTEGER,
      bank_account_id INTEGER,
      
      recurrence_type TEXT NOT NULL CHECK(recurrence_type IN ('single', 'recurring', 'installment')),
      is_recurring_active INTEGER DEFAULT 1,
      installment_number INTEGER,
      installment_total INTEGER,
      parent_transaction_id INTEGER,
      
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      
      FOREIGN KEY (category_id) REFERENCES categories (id),
      FOREIGN KEY (credit_card_id) REFERENCES credit_cards (id),
      FOREIGN KEY (bank_account_id) REFERENCES bank_accounts (id),
      FOREIGN KEY (parent_transaction_id) REFERENCES transactions (id)
    )
  `)

  // Add new columns for advanced recurrence (safe - won't delete existing data)
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN recurrence_frequency TEXT`)
  } catch (e) {
    // Column already exists, ignore
  }
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN recurrence_interval INTEGER DEFAULT 1`)
  } catch (e) {
    // Column already exists, ignore
  }
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN recurrence_day_of_week INTEGER`)
  } catch (e) {
    // Column already exists, ignore
  }
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN recurrence_days_of_month TEXT`)
  } catch (e) {
    // Column already exists, ignore
  }
  try {
    db.run(`ALTER TABLE transactions ADD COLUMN recurrence_end_date TEXT`)
  } catch (e) {
    // Column already exists, ignore
  }

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(transaction_date)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_transactions_credit_card ON transactions(credit_card_id)`)
  db.run(`CREATE INDEX IF NOT EXISTS idx_transactions_bank_account ON transactions(bank_account_id)`)

  // Insert default categories if table is empty
  const result = db.exec('SELECT COUNT(*) as count FROM categories')
  const count = result[0]?.values[0]?.[0] || 0
  
  if (count === 0) {
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Food & Dining', '#FF6B6B', '🍔', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Transportation', '#4ECDC4', '🚗', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Shopping', '#95E1D3', '🛍️', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Entertainment', '#F38181', '🎬', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Bills & Utilities', '#AA96DA', '💡', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Healthcare', '#FCBAD3', '🏥', 'expense'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Education', '#A8D8EA', '📚', 'expense'])
    
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Salary', '#6BCF7F', '💰', 'income'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Freelance', '#51CF66', '💼', 'income'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Investments', '#94D82D', '📈', 'income'])
    db.run('INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)', ['Other Income', '#82C91E', '💵', 'income'])
  }
}

function resultToArray(result: any): any[] {
  if (!result || !result[0]) return []
  const columns = result[0].columns
  const values = result[0].values
  return values.map((row: any[]) => {
    const obj: any = {}
    columns.forEach((col: string, idx: number) => {
      obj[col] = row[idx]
    })
    return obj
  })
}

function setupIpcHandlers() {
  // Categories
  ipcMain.handle('db:getCategories', () => {
    const result = db.exec('SELECT * FROM categories ORDER BY type, name')
    return resultToArray(result)
  })

  ipcMain.handle('db:createCategory', (_, category) => {
    db.run(
      'INSERT INTO categories (name, color, icon, type) VALUES (?, ?, ?, ?)',
      [category.name, category.color, category.icon, category.type]
    )
    const result = db.exec('SELECT * FROM categories WHERE id = last_insert_rowid()')
    return resultToArray(result)[0]
  })

  ipcMain.handle('db:updateCategory', (_, id, category) => {
    db.run(
      'UPDATE categories SET name = ?, color = ?, icon = ?, type = ? WHERE id = ?',
      [category.name, category.color, category.icon, category.type, id]
    )
  })

  ipcMain.handle('db:deleteCategory', (_, id) => {
    db.run('DELETE FROM categories WHERE id = ?', [id])
  })

  // Credit Cards
  ipcMain.handle('db:getCreditCards', () => {
    const result = db.exec('SELECT * FROM credit_cards ORDER BY name')
    return resultToArray(result)
  })

  ipcMain.handle('db:createCreditCard', (_, card) => {
    db.run(
      'INSERT INTO credit_cards (name, color, closing_day, due_day, limit_amount) VALUES (?, ?, ?, ?, ?)',
      [card.name, card.color, card.closing_day, card.due_day, card.limit_amount || 0]
    )
    const result = db.exec('SELECT * FROM credit_cards WHERE id = last_insert_rowid()')
    return resultToArray(result)[0]
  })

  ipcMain.handle('db:updateCreditCard', (_, id, card) => {
    db.run(
      'UPDATE credit_cards SET name = ?, color = ?, closing_day = ?, due_day = ?, limit_amount = ? WHERE id = ?',
      [card.name, card.color, card.closing_day, card.due_day, card.limit_amount, id]
    )
  })

  ipcMain.handle('db:deleteCreditCard', (_, id) => {
    db.run('DELETE FROM credit_cards WHERE id = ?', [id])
  })

  // Bank Accounts
  ipcMain.handle('db:getBankAccounts', () => {
    const result = db.exec('SELECT * FROM bank_accounts ORDER BY name')
    return resultToArray(result)
  })

  ipcMain.handle('db:createBankAccount', (_, account) => {
    db.run(
      'INSERT INTO bank_accounts (name, bank_name, color, initial_balance) VALUES (?, ?, ?, ?)',
      [account.name, account.bank_name, account.color, account.initial_balance || 0]
    )
    const result = db.exec('SELECT * FROM bank_accounts WHERE id = last_insert_rowid()')
    return resultToArray(result)[0]
  })

  ipcMain.handle('db:updateBankAccount', (_, id, account) => {
    db.run(
      'UPDATE bank_accounts SET name = ?, bank_name = ?, color = ?, initial_balance = ? WHERE id = ?',
      [account.name, account.bank_name, account.color, account.initial_balance, id]
    )
  })

  ipcMain.handle('db:deleteBankAccount', (_, id) => {
    db.run('DELETE FROM bank_accounts WHERE id = ?', [id])
  })

  // Transactions
  ipcMain.handle('db:getTransactions', (_, filters) => {
    let query = `
      SELECT t.*, c.name as category_name, c.color as category_color,
             cc.name as credit_card_name, ba.name as bank_account_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN credit_cards cc ON t.credit_card_id = cc.id
      LEFT JOIN bank_accounts ba ON t.bank_account_id = ba.id
      WHERE 1=1
    `
    
    const params: any[] = []
    
    if (filters?.startDate) {
      query += ' AND t.transaction_date >= ?'
      params.push(filters.startDate)
    }
    
    if (filters?.endDate) {
      query += ' AND t.transaction_date <= ?'
      params.push(filters.endDate)
    }
    
    if (filters?.type) {
      query += ' AND t.type = ?'
      params.push(filters.type)
    }
    
    if (filters?.categoryId) {
      query += ' AND t.category_id = ?'
      params.push(filters.categoryId)
    }
    
    query += ' ORDER BY t.transaction_date DESC, t.created_at DESC'
    
    const result = db.exec(query, params.length > 0 ? params : undefined)
    return resultToArray(result)
  })

  ipcMain.handle('db:createTransaction', (_, transaction) => {
    db.run(`
      INSERT INTO transactions (
        description, amount, transaction_date, category_id, type, payment_method,
        credit_card_id, bank_account_id, recurrence_type, installment_number,
        installment_total, parent_transaction_id, notes, recurrence_frequency,
        recurrence_interval, recurrence_day_of_week, recurrence_days_of_month, recurrence_end_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      transaction.description,
      transaction.amount,
      transaction.transaction_date,
      transaction.category_id || null,
      transaction.type,
      transaction.payment_method,
      transaction.credit_card_id || null,
      transaction.bank_account_id || null,
      transaction.recurrence_type,
      transaction.installment_number || null,
      transaction.installment_total || null,
      transaction.parent_transaction_id || null,
      transaction.notes || null,
      transaction.recurrence_frequency || null,
      transaction.recurrence_interval || 1,
      transaction.recurrence_day_of_week || null,
      transaction.recurrence_days_of_month || null,
      transaction.recurrence_end_date || null
    ])
    
    const result = db.exec('SELECT * FROM transactions WHERE id = last_insert_rowid()')
    return resultToArray(result)[0]
  })

  ipcMain.handle('db:updateTransaction', (_, id, transaction) => {
    db.run(`
      UPDATE transactions SET
        description = ?, amount = ?, transaction_date = ?, category_id = ?,
        type = ?, payment_method = ?, credit_card_id = ?, bank_account_id = ?,
        notes = ?
      WHERE id = ?
    `, [
      transaction.description,
      transaction.amount,
      transaction.transaction_date,
      transaction.category_id || null,
      transaction.type,
      transaction.payment_method,
      transaction.credit_card_id || null,
      transaction.bank_account_id || null,
      transaction.notes || null,
      id
    ])
  })

  ipcMain.handle('db:deleteTransaction', (_, id) => {
    db.run('DELETE FROM transactions WHERE id = ?', [id])
  })

  ipcMain.handle('db:stopRecurring', (_, id) => {
    db.run('UPDATE transactions SET is_recurring_active = 0 WHERE id = ?', [id])
  })

  // Generate recurring transactions
  ipcMain.handle('db:generateRecurringTransactions', () => {
    return generateRecurringTransactions()
  })

  // Dashboard
  ipcMain.handle('db:getDashboardData', (_, year, month) => {
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`
    const endDate = `${year}-${String(month).padStart(2, '0')}-31`
    
    const transResult = db.exec(`
      SELECT * FROM transactions
      WHERE transaction_date >= ? AND transaction_date <= ?
    `, [startDate, endDate])
    const transactions = resultToArray(transResult)
    
    const incomeResult = db.exec(`
      SELECT COALESCE(SUM(amount), 0) as total FROM transactions
      WHERE type = 'income' AND transaction_date >= ? AND transaction_date <= ?
    `, [startDate, endDate])
    const totalIncome = Number(incomeResult[0]?.values[0]?.[0] || 0)
    
    const expenseResult = db.exec(`
      SELECT COALESCE(SUM(amount), 0) as total FROM transactions
      WHERE type = 'expense' AND transaction_date >= ? AND transaction_date <= ?
    `, [startDate, endDate])
    const totalExpense = Number(expenseResult[0]?.values[0]?.[0] || 0)
    
    const catResult = db.exec(`
      SELECT c.name, c.color, c.icon, SUM(t.amount) as total, t.type
      FROM transactions t
      JOIN categories c ON t.category_id = c.id
      WHERE t.transaction_date >= ? AND t.transaction_date <= ?
      GROUP BY c.id, c.name, c.color, c.icon, t.type
      ORDER BY total DESC
    `, [startDate, endDate])
    const byCategory = resultToArray(catResult)
    
    return {
      transactions,
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      byCategory
    }
  })

  // Export/Import
  ipcMain.handle('db:exportData', () => {
    const categoriesResult = db.exec('SELECT * FROM categories')
    const cardsResult = db.exec('SELECT * FROM credit_cards')
    const accountsResult = db.exec('SELECT * FROM bank_accounts')
    const transactionsResult = db.exec('SELECT * FROM transactions')
    
    return {
      categories: resultToArray(categoriesResult),
      creditCards: resultToArray(cardsResult),
      bankAccounts: resultToArray(accountsResult),
      transactions: resultToArray(transactionsResult),
      exportDate: new Date().toISOString()
    }
  })

  ipcMain.handle('db:importData', (_, data) => {
    // Clear existing data
    db.run('DELETE FROM transactions')
    db.run('DELETE FROM categories')
    db.run('DELETE FROM credit_cards')
    db.run('DELETE FROM bank_accounts')
    
    // Import categories
    data.categories?.forEach((cat: any) => {
      db.run(
        'INSERT INTO categories (id, name, color, icon, type) VALUES (?, ?, ?, ?, ?)',
        [cat.id, cat.name, cat.color, cat.icon, cat.type]
      )
    })
    
    // Import credit cards
    data.creditCards?.forEach((card: any) => {
      db.run(
        'INSERT INTO credit_cards (id, name, color, closing_day, due_day, limit_amount) VALUES (?, ?, ?, ?, ?, ?)',
        [card.id, card.name, card.color, card.closing_day, card.due_day, card.limit_amount]
      )
    })
    
    // Import bank accounts
    data.bankAccounts?.forEach((acc: any) => {
      db.run(
        'INSERT INTO bank_accounts (id, name, bank_name, color, initial_balance) VALUES (?, ?, ?, ?, ?)',
        [acc.id, acc.name, acc.bank_name, acc.color, acc.initial_balance]
      )
    })
    
    // Import transactions
    data.transactions?.forEach((trans: any) => {
      db.run(`
        INSERT INTO transactions (
          id, description, amount, transaction_date, category_id, type, payment_method,
          credit_card_id, bank_account_id, recurrence_type, is_recurring_active,
          installment_number, installment_total, parent_transaction_id, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        trans.id, trans.description, trans.amount, trans.transaction_date,
        trans.category_id, trans.type, trans.payment_method, trans.credit_card_id,
        trans.bank_account_id, trans.recurrence_type, trans.is_recurring_active,
        trans.installment_number, trans.installment_total, trans.parent_transaction_id,
        trans.notes
      ])
    })
  })
}

function generateRecurringTransactions() {
  // Get all active recurring transactions (parent transactions only)
  const result = db.exec(`
    SELECT * FROM transactions
    WHERE recurrence_type = 'recurring'
    AND is_recurring_active = 1
    AND parent_transaction_id IS NULL
  `)
  const recurringTransactions = resultToArray(result)

  console.log('[Recurrence] Found', recurringTransactions.length, 'active recurring transactions')

  let generatedCount = 0
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  console.log('[Recurrence] Today:', formatDate(today))

  for (const parent of recurringTransactions) {
    console.log('[Recurrence] Processing:', parent.description, 'ID:', parent.id)
    
    if (!parent.recurrence_frequency) {
      console.log('[Recurrence] Skipping - no frequency configured')
      continue
    }

    // Parse configuration
    const config = {
      frequency: parent.recurrence_frequency,
      interval: parent.recurrence_interval || 1,
      dayOfWeek: parent.recurrence_day_of_week,
      daysOfMonth: parent.recurrence_days_of_month
        ? JSON.parse(parent.recurrence_days_of_month)
        : undefined,
      endDate: parent.recurrence_end_date
    }

    console.log('[Recurrence] Config:', config)

    // Get start date
    const startDate = parseDate(parent.transaction_date)
    console.log('[Recurrence] Start date:', formatDate(startDate))
    
    // Get all existing child transactions for this parent
    const childResult = db.exec(
      'SELECT transaction_date FROM transactions WHERE parent_transaction_id = ?',
      [parent.id]
    )
    const existingDates = new Set(
      resultToArray(childResult).map((t: any) => t.transaction_date)
    )
    console.log('[Recurrence] Existing child dates:', Array.from(existingDates))

    // Generate occurrences from start date to today
    let currentDate = new Date(startDate)
    const maxIterations = 1000 // Safety limit

    for (let i = 0; i < maxIterations; i++) {
      // Check if we've reached today
      if (currentDate > today) {
        console.log('[Recurrence] Reached future date:', formatDate(currentDate), '- stopping')
        break
      }

      // Check end date
      if (config.endDate) {
        const endDate = parseDate(config.endDate)
        if (currentDate > endDate) {
          console.log('[Recurrence] Passed end date - stopping')
          break
        }
      }

      const dateString = formatDate(currentDate)
      console.log('[Recurrence] Iteration', i, '- checking date:', dateString)

      // Skip if already exists
      if (!existingDates.has(dateString) && dateString !== parent.transaction_date) {
        console.log('[Recurrence] Creating transaction for:', dateString)
        // Create child transaction
        db.run(`
          INSERT INTO transactions (
            description, amount, transaction_date, category_id, type, payment_method,
            credit_card_id, bank_account_id, recurrence_type, parent_transaction_id, notes,
            is_recurring_active
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          parent.description,
          parent.amount,
          dateString,
          parent.category_id,
          parent.type,
          parent.payment_method,
          parent.credit_card_id,
          parent.bank_account_id,
          'recurring',
          parent.id,
          parent.notes,
          0 // Child transactions are not active (only parent controls recurrence)
        ])
        generatedCount++
        console.log('[Recurrence] Transaction created successfully')
      } else {
        console.log('[Recurrence] Skipping', dateString, '- already exists or is parent')
      }

      // Calculate next occurrence
      const nextDate = calculateNextDate(currentDate, config)
      if (!nextDate) {
        console.log('[Recurrence] No next date - stopping')
        break
      }
      console.log('[Recurrence] Next date:', formatDate(nextDate))
      currentDate = nextDate
    }
  }

  console.log('[Recurrence] Total generated:', generatedCount)
  return { generatedCount }
}

function parseDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function calculateNextDate(currentDate: Date, config: any): Date | null {
  switch (config.frequency) {
    case 'daily':
      return addDays(currentDate, config.interval)

    case 'weekly':
      // For weekly, we need to jump to the specific day of week
      const targetDayOfWeek = config.dayOfWeek
      if (targetDayOfWeek !== undefined) {
        const nextDate = addDays(currentDate, 7 * config.interval)
        return nextDate
      }
      return addDays(currentDate, 7 * config.interval)

    case 'monthly':
      if (config.daysOfMonth && config.daysOfMonth.length > 0) {
        return calculateNextMonthlyMultiple(currentDate, config.daysOfMonth)
      }
      return addMonths(currentDate, config.interval)

    default:
      return null
  }
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  const day = result.getDate()
  result.setMonth(result.getMonth() + months)
  
  // Handle month overflow (e.g., Jan 31 + 1 month = Feb 28/29)
  if (result.getDate() !== day) {
    result.setDate(0) // Set to last day of previous month
  }
  
  return result
}

function calculateNextMonthlyMultiple(currentDate: Date, daysOfMonth: number[]): Date {
  const currentDay = currentDate.getDate()
  const sortedDays = [...daysOfMonth].sort((a, b) => a - b)

  // Find next day in current month
  const nextDayThisMonth = sortedDays.find(day => day > currentDay)

  if (nextDayThisMonth) {
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      nextDayThisMonth
    )
  } else {
    // Use first day in next month
    const nextMonth = currentDate.getMonth() + 1
    const nextYear = nextMonth > 11 ? currentDate.getFullYear() + 1 : currentDate.getFullYear()
    const adjustedMonth = nextMonth > 11 ? 0 : nextMonth

    return new Date(nextYear, adjustedMonth, sortedDays[0])
  }
}

export function closeDatabase() {
  if (db) {
    const userDataPath = app.getPath('userData')
    const dbPath = path.join(userDataPath, 'expenditure-manager.db')
    saveDatabase(dbPath)
    db.close()
  }
}
