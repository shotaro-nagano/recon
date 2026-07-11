/* ============================================================
   ③ 弱点分析(自分宛)
   失点しやすいパターンの TOP3 をデフォルト表示。
   そのほかは「タブ(閉)」の中で、種類(タグ)のラジオボタンを選ぶと表示。
   失点局面のコメントはタイトル直下に配置。効く練習の表示は無し。
   ※将来、動画解析の実データが入れば発生頻度で並べ替える(現状はカタログ)。
   ============================================================ */
import { useState } from 'react';
import {
  featuredWeaknesses, WEAKNESS_PATTERNS, WEAKNESS_TAGS,
} from '@/domain/coach/weaknesses';
import type { WeaknessPattern, WeaknessTag } from '@/domain/coach/weaknesses';
import { Card, Collapsible, SectionLabel } from '@/components/ui';

const TAG_COLOR: Record<WeaknessTag, string> = {
  レシーブ: 'var(--accent)',
  台上: '#38BDF8',
  サーブ: '#A78BFA',
  ラリー: 'var(--warn)',
  フットワーク: '#34D399',
  イレギュラー: 'var(--line-dim)',
};

function TagPill({ tag }: { tag: WeaknessTag }) {
  const c = TAG_COLOR[tag];
  return (
    <span
      className="small"
      style={{
        flexShrink: 0, padding: '1px 9px', borderRadius: 'var(--radius-pill)',
        fontWeight: 700, color: c, border: `1px solid ${c}`,
      }}
    >
      {tag}
    </span>
  );
}

function PatternCard({ w, rank, featured = false }: { w: WeaknessPattern; rank?: number; featured?: boolean }) {
  return (
    <Card accent={featured}>
      {/* タイトル + 種類タグ */}
      <div className="spread" style={{ gap: 8, alignItems: 'flex-start' }}>
        <strong style={{ fontSize: 15 }}>
          {rank ? <span className="mono" style={{ color: 'var(--accent)', marginRight: 6 }}>{rank}.</span> : null}
          {w.title}
        </strong>
        <TagPill tag={w.tag} />
      </div>

      {/* 失点局面(タイトルの直下) */}
      <div
        className="row miss-box"
        style={{
          gap: 8, marginTop: 8, padding: '8px 10px', borderRadius: 'var(--radius-sm)',
          background: 'var(--neg-soft)', border: '1px solid var(--neg)',
        }}
      >
        <span style={{ color: 'var(--neg)', fontWeight: 700, flexShrink: 0 }}>✗ 失点</span>
        <span className="small" style={{ color: 'var(--neg)' }}>{w.missPoint}</span>
      </div>

      {/* 状況 → 経過 のシーケンス(縦タイムライン) */}
      <div className="seq" style={{ marginTop: 10 }}>
        {w.steps.map((s, i) => (
          <div className="seq-row" key={i}>
            <span className="seq-no">{i + 1}</span>
            <span className="seq-step">{s}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function WeaknessTab() {
  const [tag, setTag] = useState<WeaknessTag | 'all'>('all');

  // 失点TOP3(代表パターンの上位3件)をデフォルト表示
  const top3 = featuredWeaknesses().slice(0, 3);
  const top3Ids = new Set(top3.map((w) => w.id));
  const restAll = WEAKNESS_PATTERNS.filter((w) => !top3Ids.has(w.id));
  const shownRest = tag === 'all' ? restAll : restAll.filter((w) => w.tag === tag);

  return (
    <div className="stack">
      <Card>
        <SectionLabel>失点しやすいパターン TOP3</SectionLabel>
        <p className="small muted">
          試合で崩れやすい形の上位3つです。動画を取り込むと、あなたの<b>実際の発生回数</b>で並べ替わります。
        </p>
      </Card>

      {/* 失点TOP3(デフォルト表示) */}
      {top3.map((w, i) => <PatternCard key={w.id} w={w} rank={i + 1} featured />)}

      {/* そのほか(タブで閉じておく・ラジオボタンで種類を選ぶと表示) */}
      <Collapsible
        title="そのほかの失点パターン"
        openLabel="そのほかの失点パターンも見る"
        closeLabel="とじる"
      >
        <Card>
          <SectionLabel>種類でしぼる</SectionLabel>
          <div role="radiogroup" className="stack" style={{ gap: 7, marginTop: 8 }}>
            {(['all', ...WEAKNESS_TAGS] as const).map((t) => {
              const active = tag === t;
              return (
                <label key={t} className="row" style={{ gap: 9, cursor: 'pointer', alignItems: 'center' }}>
                  <input
                    type="radio"
                    name="weakness-tag"
                    checked={active}
                    onChange={() => setTag(t)}
                    style={{ width: 16, height: 16, accentColor: 'var(--accent)', flexShrink: 0 }}
                  />
                  <span style={{ fontWeight: active ? 700 : 400, color: active ? 'var(--accent)' : 'var(--court-line)' }}>
                    {t === 'all' ? 'すべて' : t}
                  </span>
                </label>
              );
            })}
          </div>
        </Card>

        <div className="stack">
          {shownRest.map((w) => <PatternCard key={w.id} w={w} />)}
        </div>
      </Collapsible>
    </div>
  );
}
