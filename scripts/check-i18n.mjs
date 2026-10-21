// 翻訳キーの抜け・不整合チェック: node scripts/check-i18n.mjs
// - 画面コード内の t('日本語') が、en/fr/de の全辞書にあるか
// - 全辞書で {name} 形式のプレースホルダが原文と一致しているか
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const jp = /[ぁ-んァ-ヶ一-龠]/
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
const files = walk('app').filter((f) => /\.tsx?$/.test(f) && !f.startsWith(join('app', 'admin')) && !f.includes(join('app', 'api', 'admin')))
const used = new Set()
for (const f of files) {
  const src = readFileSync(f, 'utf8')
  for (const m of src.matchAll(/(?<![\w.])t\('((?:[^'\\]|\\.)*)'/g)) {
    const k = m[1].replace(/\\'/g, "'")
    if (jp.test(k)) used.add(k)
  }
}
const load = (lang) => {
  const d = {}
  for (const line of readFileSync(`lib/i18n/dict-${lang}.ts`, 'utf8').split('\n')) {
    const m = line.match(/^\s+("(?:[^"\\]|\\.)*"): ("(?:[^"\\]|\\.)*"),$/)
    if (m) d[JSON.parse(m[1])] = JSON.parse(m[2])
  }
  return d
}
const ph = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',')
let bad = 0
for (const lang of ['en', 'fr', 'de']) {
  const d = load(lang)
  for (const k of used) if (!(k in d)) { console.log(`[${lang}] 未登録: ${k}`); bad++ }
  for (const [k, v] of Object.entries(d)) if (ph(k) !== ph(v)) { console.log(`[${lang}] プレースホルダ不一致: ${k}`); bad++ }
}
console.log(bad ? `NG: ${bad}件` : `OK: ${used.size}件のキーが3言語すべてに登録済み`)
process.exit(bad ? 1 : 0)
