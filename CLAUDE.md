# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Important: Next.js version note

This project runs Next.js **16.2.6**, which may have breaking changes from your training data. Before writing code that touches routing, server components, or config APIs, check `node_modules/next/dist/docs/` for the authoritative reference. Heed deprecation notices.

## Commands

```bash
npm run dev      # Start dev server (Turbopack) at http://localhost:3000
npm run build    # Production build
npm run start    # Serve production build
npm run lint     # ESLint check
```

No test runner is configured yet.

## Architecture

**Router:** App Router only — all routes live under `app/`. No `pages/` directory.

**Path alias:** `@/*` resolves to the project root (e.g. `@/app/layout.tsx`).

**Styling:** Tailwind CSS v4. Configuration is CSS-first — there is no `tailwind.config.js`. Instead, `app/globals.css` uses:
- `@import "tailwindcss"` (replaces the v3 directives)
- `@theme inline { ... }` to map CSS custom properties to Tailwind tokens

The global color tokens (`--background`, `--foreground`) and font tokens (`--font-geist-sans`, `--font-geist-mono`) are defined in `globals.css` and wired into Tailwind via `@theme inline`. Dark mode is handled via `@media (prefers-color-scheme: dark)` in CSS, not a Tailwind dark mode class.

**Fonts:** Geist Sans and Geist Mono are loaded from `next/font/google` in `app/layout.tsx` and injected as CSS variables on `<html>`. Reference them via `font-sans` / `font-mono` Tailwind utilities or the CSS variables directly.

**TypeScript:** Strict mode is enabled. `moduleResolution` is `bundler`.

## Internationalization (en / fr / de)

- URL: `/en/…` `/fr/…` `/de/…`（日本語は接頭辞なし）。`proxy.ts` が接頭辞を外して内部転送し、言語を `x-lw-locale` ヘッダーで渡す。`/admin`・`/api` は日本語のみ（言語付きURLは言語なしへリダイレクト）。
- 翻訳は「日本語の原文をキーにした辞書」方式: `lib/i18n/dict-en.ts` / `dict-fr.ts` / `dict-de.ts`。画面側は `const t = useT()` → `t('日本語')`、変数は `t('{n}名', { n })`。
  リンクは `const lp = useLP()` → `lp('/partner')` で言語を引き継ぐ（`/admin` `/api` は変換されない）。日付は `useDateLocale()`。
- 言語の記憶: 言語付きURLを開くと Cookie `lw_locale` に保存し、言語なしURL（GETのページ表示）を開くとその言語のURLへ307で移す。切替リンクを押すと Cookie を更新（JPを押すと `ja` になり移動しない）。`proxy.ts` と `lib/i18n/client.tsx` の LangSwitcher。
- APIが返す日本語のエラー文は、画面側で `t(data.error)` を通して翻訳する（APIは日本語のまま）。
- 日本語文言を足したら、3つの辞書すべてに訳を足し、`node scripts/check-i18n.mjs` で抜けを確認する。
- 言語を増やす: `lib/i18n/config.ts` の `LOCALES` / `LOCALE_LABELS` / `DATE_LOCALES` / `DICTS`、`proxy.ts` の正規表現とmatcher、辞書ファイルを追加。
- `npm run build` はGoogle Fontsの取得が必要（ネットワーク制限のある環境では失敗する）。

## Supabase keep-alive

- Supabase無料プランは「DB利用が少ない状態が7日続く」と自動休止される。`/api/keepalive` は呼ばれるたびに軽い読み取り（users・plans・partner_profiles の件数）を3回行う（データは返さない）。
- 呼び出し元: `vercel.json` の Cron（毎日 03:00 UTC台。Hobbyは1日1回まで）と `.github/workflows/supabase-keepalive.yml`（6時間ごと）。
- 2026-12: 1日1回・1クエリの時点ではSupabaseから休止予告メールが届いたため、回数を増やした。効果は数日運用して確認する。
- 公開リポジトリでは60日間動きがないとGitHubが定期ワークフローを自動停止する。その間もVercel Cronは動く。休止したらSupabaseダッシュボードの Resume project、または Supabase MCP の restore_project で再開する。
