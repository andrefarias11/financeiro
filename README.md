# Pulso — Consultor Financeiro Pessoal (PWA)

PWA mobile-first focado na experiência de **iPhone (iOS 18)** para organização e consultoria financeira pessoal, construído com **Next.js (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Vaul** (drawers deslizáveis nativos), **Recharts** e **IndexedDB** (offline-first).

## Principais Funcionalidades

- **Experiência Nativa iOS (PWA):** `manifest.json` standalone, `apple-mobile-web-app-capable`, `black-translucent`, `viewport-fit=cover`, safe areas (Dynamic Island e Home Indicator), Service Worker offline-first, touch targets mínimos de `44px`, `inputMode="decimal"` e **Bottom Tab Bar** com glassmorphism e botão central `+`.
- **Início (Dashboard):** Seletor mensal `< Dezembro 2026 >`, Modo Privacidade (olho), alternador Dark/Light Mode (Dark padrão), saldo do mês, Entradas/Saídas, barra de orçamento, gráfico Donut interativo por categoria e lista dos 5 últimos lançamentos.
- **Extrato:** Busca por texto, chips horizontais roláveis por categoria, filtro avançado em Bottom Sheet (`vaul`) por tipo/status/método, totalizador dinâmico dos itens filtrados e edição/exclusão inline com confirmação.
- **Consultor Financeiro:** Score de Saúde Financeira (0–100) com gauge radial, regra **50/30/20** automática comparando ideal vs. real, insights acionáveis baseados nos dados reais (incluindo variação mês a mês e projeção até o fim do mês) e tetos mensais por categoria com alertas em **80%** e **>100%**.
- **Categorias & Backup:** CRUD completo de categorias (ícone, cor, grupo 50/30/20 e limite mensal opcional) + **Exportar / Importar JSON** e botão **Zerar todos os dados** (mantendo as categorias padrão).

## Arquitetura de Dados (Pronta para Nuvem)

A camada de persistência em `src/lib/repositories/` é desacoplada pela interface assíncrona `IFinanceRepository`:
- `indexeddb.ts` — armazenamento principal offline-first no dispositivo.
- `localstorage.ts` — fallback automático quando IndexedDB não está disponível.
- `seed.ts` — categorias padrão da regra 50/30/20 (o app inicia zerado, sem lançamentos ou limites fictícios).

Para migrar para Supabase/PostgreSQL futuramente, basta implementar `IFinanceRepository` e trocar a factory em `src/lib/repositories/index.ts`.

## Desenvolvimento e Build

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Deploy na Vercel

O projeto está 100% compatível com a Vercel (`npm run build` sem erros de tipagem), com headers configurados em `next.config.ts` para entrega correta do `/sw.js` e `/manifest.json`.
