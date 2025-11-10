# Quick Start Guide / Guia de Início Rápido

## First Time Setup / Configuração Inicial

### Prerequisites / Pré-requisitos
- Node.js 18+ installed
- Git installed

### Installation / Instalação

```bash
# 1. Clone the repository (if not done yet)
git clone https://github.com/torresJ04/expenditure-manager.git
cd expenditure-manager

# 2. Install dependencies
npm install

# 3. Run in development mode
npm run electron:dev
```

## Development Commands / Comandos de Desenvolvimento

### Run in Development Mode / Executar em Modo Desenvolvimento
```bash
npm run electron:dev
```

This will:
- Start Vite dev server on `http://localhost:5173`
- Compile Electron TypeScript files
- Launch Electron with hot reload

### Build for Production / Compilar para Produção

#### Build for All Platforms / Compilar para Todas as Plataformas
```bash
npm run build
```

#### Build for Specific Platform / Compilar para Plataforma Específica

**Windows:**
```bash
npm run build:win
```

**macOS:**
```bash
npm run build:mac
```

**Linux:**
```bash
npm run build:linux
```

## Project Structure / Estrutura do Projeto

```
expenditure-manager/
├── electron/              # Electron main process
│   ├── main.ts           # Entry point
│   ├── preload.ts        # Preload script (bridge)
│   └── database.ts       # SQLite database logic
├── src/                  # React application
│   ├── components/       # Reusable components
│   │   └── Layout/       # Main layout component
│   ├── pages/           # Page components
│   │   ├── Dashboard/
│   │   ├── Transactions/
│   │   ├── CreditCards/
│   │   ├── BankAccounts/
│   │   ├── Categories/
│   │   └── Settings/
│   ├── types/           # TypeScript type definitions
│   ├── theme/           # Material-UI theme
│   ├── i18n/            # Internationalization
│   │   ├── config.ts
│   │   └── locales/
│   │       ├── en.json
│   │       └── pt-BR.json
│   └── main.tsx         # React entry point
├── package.json         # Dependencies and scripts
└── vite.config.ts       # Vite configuration
```

## Features Overview / Visão Geral das Funcionalidades

### 1. Dashboard
- Monthly overview of income and expenses
- Balance calculation
- Expenses by category
- Recent transactions list

### 2. Transactions
- **Single Transactions**: One-time payments
- **Recurring Transactions**: Repeat monthly until stopped
- **Installment Payments**: Split into N monthly installments
- Multiple payment methods: Credit Card, Debit, PIX, Transfer, Boleto, Cash
- Link to credit cards or bank accounts
- Category assignment

### 3. Credit Cards
- Name, color customization
- Closing day (Data Fecha Fatura)
- Due day (Data Venc. Fatura)
- Credit limit tracking
- Best purchase day calculation

### 4. Bank Accounts
- Multiple bank accounts
- Initial balance tracking
- Color coding
- Transaction linkage

### 5. Categories
- Custom income and expense categories
- Icon and color customization
- Emoji support

### 6. Settings
- Language switching (EN/PT-BR)
- Data export (JSON)
- Data import (with full restore)

## Database Location / Localização do Banco de Dados

The SQLite database is stored at:
- **Windows**: `%APPDATA%/expenditure-manager/expenditure-manager.db`
- **macOS**: `~/Library/Application Support/expenditure-manager/expenditure-manager.db`
- **Linux**: `~/.config/expenditure-manager/expenditure-manager.db`

## Troubleshooting / Solução de Problemas

### Port 5173 already in use
If port 5173 is already in use, edit `vite.config.ts` and change the port:
```typescript
server: {
  port: 5174, // Change to another port
},
```

### Build fails
Make sure all dependencies are installed:
```bash
rm -rf node_modules package-lock.json
npm install
```

### Database errors
Delete the database file and restart the app to create a fresh database with default categories.

## Next Steps / Próximos Passos

1. **Push to GitHub**:
```bash
git push -u origin main
```

2. **Test the application**:
```bash
npm run electron:dev
```

3. **Create your first transaction**:
   - Add a category
   - Add a credit card or bank account
   - Create a transaction

4. **Export your data regularly** for backup

## Future Mobile App / Futuro App Mobile

The codebase is structured to facilitate creating a separate mobile app using React Native:
- Shared TypeScript types in `src/types/`
- i18n configuration can be reused
- Database schema documented in `electron/database.ts`
- UI components follow Material Design principles

Keep desktop and mobile apps separate until desktop is 100% stable!

---

**Need Help?** Check the main README.md or open an issue on GitHub.

