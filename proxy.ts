import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 多言語: /en/xxx /fr/xxx /de/xxx を /xxx へ内部転送し、言語を x-lw-locale ヘッダーで渡す。
// 管理画面(/admin)は日本語のみなので、言語付きURLで来たら言語なしのURLへ戻す。
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const m = pathname.match(/^\/(en|fr|de)(\/.*)?$/)
  if (!m) return NextResponse.next()
  const locale = m[1]
  const rest = m[2] || '/'

  const url = request.nextUrl.clone()
  url.pathname = rest
  if (/^\/(admin|api)(\/|$)/.test(rest)) return NextResponse.redirect(url)

  const headers = new Headers(request.headers)
  headers.set('x-lw-locale', locale)
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  matcher: ['/(en|fr|de)', '/(en|fr|de)/:path*'],
}
