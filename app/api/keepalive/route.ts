import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Supabase（無料プラン）はDBの利用が少ない状態が7日続くと自動で休止される。
// Supabaseの公式ドキュメントでは「1日に数回のユーザーのDBリクエスト」が目安とされているため、
// 呼ばれるたびに軽い読み取りを数回行う（データは一切返さない。件数も返さない）。
//
// 呼び出し元は2つ:
// - vercel.json の Cron（Hobbyプランは1日1回まで）
// - .github/workflows/supabase-keepalive.yml（6時間ごと）
export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // 別々の読み取りクエリとして実行する（1回のクエリにまとめない）
    await prisma.user.count()
    await prisma.plan.count()
    await prisma.partnerProfile.count()
    return NextResponse.json({ ok: true })
  } catch (e) {
    console.error('keepalive failed', e)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
