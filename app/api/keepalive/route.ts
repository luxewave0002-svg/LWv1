import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Supabase（無料プラン）はDBの利用が少ない状態が7日続くと自動で休止される。
// vercel.json の Cron が1日1回このURLを呼び、実際にテーブルを1回読むことで休止を防ぐ。
// データは一切返さない（件数も返さない）。
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    await prisma.user.count()
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('keepalive failed', e)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
