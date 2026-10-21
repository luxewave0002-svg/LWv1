'use client'

export const dynamic = 'force-dynamic'

import Image from 'next/image'
import { signIn } from 'next-auth/react'
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useT, useLP } from '@/lib/i18n/client'

// ログイン後の遷移先。外部サイトへ飛ばされないよう、自サイト内の絶対パスのみ許可する。
function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/partner'
  return raw
}

function LoginForm() {
  const t = useT()
  const lp = useLP()
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = safeNext(searchParams.get('next'))
  const adminMode = nextPath === '/admin'
  const [tab, setTab] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [confirm, setConfirm] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    // 管理者ログインでは登録タブへ切り替えない
    if (adminMode) return
    const code = searchParams.get('invite') ?? searchParams.get('ref') ?? ''
    if (code) {
      setInviteCode(code)
      setTab('register')
    }
    if (searchParams.get('tab') === 'register') setTab('register')
  }, [searchParams, adminMode])

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    if (res?.error) {
      setError(t('メールアドレスまたはパスワードが正しくありません'))
    } else {
      router.push(lp(nextPath))
    }
    setLoading(false)
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password !== confirm) {
      setError(t('パスワードが一致しません'))
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, inviteCode: inviteCode || undefined }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(t(data.error ?? '登録に失敗しました'))
        setLoading(false)
        return
      }
      const login = await signIn('credentials', { email, password, redirect: false })
      if (login?.error) {
        setError(t('登録しましたがログインに失敗しました。ログインタブからお試しください。'))
      } else {
        router.push(lp('/partner'))
      }
    } catch {
      setError(t('サーバーに接続できませんでした。しばらく待ってから再試行してください。'))
    }
    setLoading(false)
  }

  async function handleGoogleSignIn() {
    setGoogleLoading(true)
    await signIn('google', { callbackUrl: lp(nextPath) })
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-lw-void">
      {/* Wordmark */}
      <div className="mb-8 text-center">
        <Image src="/logo.png" alt="LUXE WAVE" width={192} height={48} className="h-12 w-auto mx-auto select-none" />
        <div className="mt-2 h-px w-24 mx-auto bg-lw-gold/30" />
      </div>

      <div className="w-full max-w-md bg-lw-surface rounded-2xl p-8 shadow-2xl border border-lw-gold/10">
        {adminMode && (
          <div className="mb-6 rounded-lg bg-lw-raised border border-lw-gold/20 px-4 py-2.5 text-center">
            <p className="text-xs text-lw-gold tracking-[0.06em]">{t('管理者ページへログイン')}</p>
            <p className="text-[10px] text-lw-text-tertiary mt-0.5">{t('認証後 /admin へ移動します')}</p>
          </div>
        )}

        {/* Tab switcher — 管理者ログインでは新規登録を出さない */}
        {!adminMode && (
        <div className="flex mb-8 border-b border-lw-gold/10">
          {(['login', 'register'] as const).map((tabKey) => (
            <button
              key={tabKey}
              onClick={() => { setTab(tabKey); setError('') }}
              className={`flex-1 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
                tab === tabKey
                  ? 'border-lw-gold text-lw-text-primary'
                  : 'border-transparent text-lw-text-tertiary hover:text-lw-text-secondary'
              }`}
            >
              {tabKey === 'login' ? t('ログイン') : t('新規登録')}
            </button>
          ))}
        </div>
        )}

        {tab === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('メールアドレス')}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('パスワード')}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-lw-gold hover:bg-lw-gold-mid disabled:opacity-50 text-lw-void font-semibold py-2.5 rounded-lg transition-colors">
              {loading ? t('ログイン中...') : t('ログイン')}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('お名前')}</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} required
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('メールアドレス')}</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('パスワード（8文字以上）')}</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">{t('パスワード確認')}</label>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required
                className="w-full bg-lw-raised border border-lw-gold/15 rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors" />
            </div>
            <div>
              <label className="block text-xs text-lw-text-tertiary mb-1.5 tracking-[0.08em] uppercase">
                {t('招待コード')} <span className="text-red-400">*</span>
                {inviteCode && <span className="ml-2 normal-case text-lw-gold text-xs">{t('（自動入力済み）')}</span>}
              </label>
              <input type="text" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)}
                placeholder={t('招待コードを入力してください')}
                required
                className={`w-full bg-lw-raised border rounded-lg px-4 py-2.5 text-lw-text-primary focus:outline-none focus:border-lw-gold-muted transition-colors ${
                  inviteCode ? 'border-lw-gold/60' : 'border-lw-gold/15'
                }`} />
              <p className="text-xs text-lw-text-tertiary mt-1">{t('招待コードをお持ちでない方は登録できません')}</p>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button type="submit" disabled={loading}
              className="w-full bg-lw-gold hover:bg-lw-gold-mid disabled:opacity-50 text-lw-void font-semibold py-2.5 rounded-lg transition-colors">
              {loading ? t('登録中...') : t('アカウントを作成')}
            </button>
          </form>
        )}

        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-lw-gold/10" />
          <span className="px-4 text-sm text-lw-text-tertiary">{t('または')}</span>
          <div className="flex-1 border-t border-lw-gold/10" />
        </div>

        <button
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-100 disabled:opacity-50 text-gray-800 font-semibold py-2.5 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          {googleLoading ? t('処理中...') : t('Google でログイン / 登録')}
        </button>

        <div className="mt-6 pt-5 border-t border-lw-gold/10 text-center">
          <a
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs text-lw-text-tertiary hover:text-lw-gold transition-colors"
          >
            {t('管理者ページ')}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
