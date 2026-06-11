# FinTrack-AI - Personal Finance Manager

Gestor de financas pessoais com insights AI (Google Gemini).

## Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS, Recharts
- **Desktop:** Electron
- **Mobile:** Capacitor (Android)
- **AI:** Google Gemini API
- **Testes:** Vitest, Testing Library

## Funcionalidades

- Registo de receitas e despesas
- Dashboard com saldo, resumos
- Graficos circulares por categoria (Recharts)
- Insights financeiros via IA (Gemini)
- Importacao Excel (xlsx)
- Detecao de duplicados
- Filtros por categoria, data, tipo
- Undo delete
- Cross-platform: Web, Desktop, Android

## Instalacao

```bash
npm install
cp .env.example .env.local  # Adicionar chave Gemini
```

## Executar

```bash
npm run dev           # Web
npm run electron:dev  # Desktop (Electron)
```

## Testes

```bash
npm test              # Vitest
```

## Build

```bash
npm run build           # Web
npm run build:windows   # Windows installer
npm run apk:build       # Android APK
```
