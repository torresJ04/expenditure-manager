# Deployment & GitHub Push Guide

## Push to GitHub

Para enviar seu código para o GitHub, execute:

```bash
# Configurar o repositório remoto (se ainda não estiver configurado)
git remote -v

# Se o remote já existe, apenas faça push
git push -u origin main
```

Se você receber um erro de autenticação, você tem duas opções:

### Opção 1: HTTPS com Personal Access Token (Recomendado)

1. Vá para GitHub → Settings → Developer settings → Personal access tokens
2. Crie um novo token com permissões de `repo`
3. Use o token como senha quando o Git pedir

```bash
git push -u origin main
Username: seu-usuario
Password: seu-personal-access-token
```

### Opção 2: SSH

```bash
# Configurar SSH key (se ainda não tiver)
ssh-keygen -t ed25519 -C "seu-email@example.com"

# Adicionar a chave ao ssh-agent
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519

# Copiar a chave pública
cat ~/.ssh/id_ed25519.pub

# Adicionar a chave no GitHub → Settings → SSH and GPG keys → New SSH key

# Alterar o remote para SSH
git remote set-url origin git@github.com:torresJ04/expenditure-manager.git

# Push
git push -u origin main
```

## Verificar Status dos Commits

```bash
git log --oneline
git status
```

## Commits Realizados

1. **Initial commit**: Estrutura completa do aplicativo
2. **Fix types**: Correções de tipos TypeScript e guia rápido

## Build Scripts

### Para Desenvolvimento
```bash
npm run electron:dev
```

### Para Produção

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

Os executáveis serão gerados em `release/{version}/`

## Estrutura de Build

```
release/
└── 1.0.0/
    ├── Expenditure Manager-1.0.0.dmg           (macOS)
    ├── Expenditure Manager-1.0.0-arm64.dmg     (macOS ARM)
    ├── Expenditure Manager Setup 1.0.0.exe     (Windows)
    ├── Expenditure Manager 1.0.0.exe           (Windows Portable)
    ├── expenditure-manager-1.0.0.AppImage      (Linux)
    └── expenditure-manager_1.0.0_amd64.deb     (Linux Debian)
```

## Configurações Importantes

### electron-builder Configuration (package.json)

```json
{
  "build": {
    "appId": "com.jtorres.expendituremanager",
    "productName": "Expenditure Manager",
    "mac": {
      "target": ["dmg", "zip"],
      "category": "public.app-category.finance"
    },
    "win": {
      "target": ["nsis", "portable"]
    },
    "linux": {
      "target": ["AppImage", "deb"],
      "category": "Finance"
    }
  }
}
```

## Code Signing (Opcional)

Para distribuir o app profissionalmente, você precisará de code signing:

### macOS
```bash
export CSC_LINK=path/to/certificate.p12
export CSC_KEY_PASSWORD=your-password
npm run build:mac
```

### Windows
```bash
set CSC_LINK=path\to\certificate.pfx
set CSC_KEY_PASSWORD=your-password
npm run build:win
```

## Distribuição

### Opção 1: GitHub Releases
1. Faça push do código
2. Crie uma release no GitHub
3. Anexe os executáveis gerados em `release/`

### Opção 2: Electron Forge/Update Server
- Configure auto-update usando electron-updater
- Host os arquivos em um servidor ou CDN

## Testando o Build

Antes de distribuir, teste o executável:

```bash
# Build
npm run build:mac  # ou win/linux

# Execute o app gerado
open release/1.0.0/Expenditure\ Manager-1.0.0.dmg
```

## Troubleshooting

### Build falha no macOS
```bash
# Instalar dependências do sistema
xcode-select --install
```

### Build falha no Windows
- Instalar Visual Studio Build Tools
- Ou instalar windows-build-tools: `npm install --global windows-build-tools`

### Build falha no Linux
```bash
# Ubuntu/Debian
sudo apt-get install build-essential

# Fedora/RHEL
sudo dnf groupinstall "Development Tools"
```

## Next Steps

1. ✅ Código commitado localmente
2. ⏳ Push para GitHub: `git push -u origin main`
3. ⏳ Testar o app: `npm run electron:dev`
4. ⏳ Build para produção: `npm run build`
5. ⏳ Criar release no GitHub com os executáveis

---

**Ready to deploy!** 🚀

