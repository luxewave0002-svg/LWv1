'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import Link from 'next/link'
import { useT, useLP } from '@/lib/i18n/client'

function CompleteView() {
  const t = useT()
  const lp = useLP()
  const searchParams = useSearchParams()
  const purchaseId = searchParams.get('purchaseId')

  return (
    <div className="min-h-screen bg-lw-void flex items-center justify-center text-lw-text-primary">
      <div className="max-w-md text-center space-y-6 bg-lw-surface rounded-2xl p-10 border border-lw-gold/10">
        <div className="w-16 h-16 rounded-full bg-lw-teal-muted/40 border border-lw-teal-mid/50 flex items-center justify-center mx-auto">
          <svg className="w-8 h-8 text-lw-teal" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
          </svg>
        </div>
        <h1 className="text-2xl font-display font-light text-lw-teal">{t('購入が完了しました')}</h1>
        <p className="text-lw-text-secondary text-sm">
          {t('ご購入ありがとうございます。')}
          <br />
          {t('決済が確認されるとサービスが有効化されます。')}
        </p>
        {purchaseId && (
          <div className="bg-lw-raised rounded-lg px-4 py-2 text-xs text-lw-text-tertiary font-mono border border-lw-gold/5">
            {t('注文ID: {id}', { id: purchaseId })}
          </div>
        )}
        <div className="flex gap-3 justify-center">
          <Link
            href={lp('/partner')}
            className="bg-lw-gold hover:bg-lw-gold-mid text-lw-void px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            {t('ダッシュボードへ')}
          </Link>
          <Link
            href={lp('/checkout')}
            className="border border-lw-gold/15 hover:border-lw-gold/30 text-lw-text-secondary hover:text-lw-text-primary px-6 py-2.5 rounded-xl font-medium transition-colors"
          >
            {t('他のプランを見る')}
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function CompletePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-lw-void" />}>
      <CompleteView />
    </Suspense>
  )
}
