# Expenditure Manager / Gerenciador de Gastos

A modern, cross-platform expense and income management application built with Electron, React, and TypeScript.

## Features / Funcionalidades

### Multi-language Support
- English
- Portuguese (Brazil)

### Core Features
- **Dashboard**: Overview of income, expenses, and balance
- **Transactions Management**: Create and manage transactions with multiple types:
  - Single transactions
  - Recurring transactions (monthly)
  - Installment payments
- **Credit Cards**: Manage credit cards with billing cycles
- **Bank Accounts**: Track multiple bank accounts
- **Categories**: Customizable income and expense categories
- **Data Export/Import**: Backup and restore your data

### Transaction Features
- Multiple payment methods: Credit Card, Debit Card, PIX, Transfer, Boleto, Cash
- Link transactions to credit cards or bank accounts
- Installment payments with automatic calculation
- Recurring transactions that repeat monthly
- Category-based organization with custom icons and colors

## Technologies / Tecnologias

- **Electron**: Cross-platform desktop framework
- **React**: UI library
- **TypeScript**: Type-safe JavaScript
- **Material-UI**: Modern React component library
- **SQLite**: Local database (better-sqlite3)
- **i18next**: Internationalization
- **Vite**: Fast build tool

## Prerequisites / Pré-requisitos

- Node.js 18+ and npm
- Python 3.x (for building native modules)
- Build tools:
  - **Windows**: Visual Studio Build Tools
  - **macOS**: Xcode Command Line Tools
  - **Linux**: build-essential

## Installation / Instalação

```bash
# Clone the repository
git clone https://github.com/torresJ04/expenditure-manager.git
cd expenditure-manager

# Install dependencies
npm install
```

## Development / Desenvolvimento

```bash
# Start development mode
npm run electron:dev
```

This will:
1. Start the Vite dev server
2. Launch Electron with hot reload

## Building / Compilação

### Build for all platforms / Compilar para todas as plataformas
```bash
npm run build
```

### Build for specific platform / Compilar para plataforma específica

```bash
# Windows
npm run build:win

# macOS
npm run build:mac

# Linux
npm run build:linux
```

The built applications will be available in the `release/{version}` directory.

## Data Storage / Armazenamento de Dados

Application data is stored in:
- **Windows**: `%APPDATA%/expenditure-manager/expenditure-manager.db`
- **macOS**: `~/Library/Application Support/expenditure-manager/expenditure-manager.db`
- **Linux**: `~/.config/expenditure-manager/expenditure-manager.db`

The data persists even after uninstalling the application and can be backed up using the export feature.

## Project Structure / Estrutura do Projeto

```
expenditure-manager/
├── electron/              # Electron main process
│   ├── main.ts           # Main process entry
│   ├── preload.ts        # Preload script
│   └── database.ts       # SQLite database setup
├── src/                  # React application
│   ├── components/       # React components
│   ├── pages/           # Page components
│   ├── types/           # TypeScript types
│   ├── theme/           # Material-UI theme
│   ├── i18n/            # Internationalization
│   └── main.tsx         # React entry point
├── package.json         # Dependencies and scripts
└── vite.config.ts       # Vite configuration
```

## Credit Card Billing Logic / Lógica de Faturamento de Cartão

The application implements the following billing logic for credit cards:

- **Closing Day** (Data Fecha Fatura): Day of the month when the billing cycle closes
- **Due Day** (Data Venc. Fatura): Payment due date
- **Best Purchase Day** (Data Melhor Compra): Same as closing day

Purchases made between the closing day and the day before next month's closing day will appear on next month's bill.

**Example**: Card with closing day = 9
- Purchases between 09/10 and 08/11 will be paid in November's bill
- Purchases between 09/11 and 08/12 will be paid in December's bill

## Future Plans / Planos Futuros

- Mobile app (Android/iOS) using React Native
- Cloud sync
- Budget planning and alerts
- Reports and analytics
- Receipt photo attachments

## License / Licença

MIT

## Author / Autor

J. Torres

## Contributing / Contribuindo

Contributions are welcome! Please feel free to submit a Pull Request.

---

Made with ❤️ using Electron, React, and TypeScript

