import { Link } from 'react-router-dom'
import { ArrowUpRight, ShieldAlert, Dog, Cat } from 'lucide-react'
import { CATEGORY_META, HOST_META, RISK_META } from '../data/parasites'
import type { Parasite } from '../data/types'
import { ParasiteGlyph } from './Brand'

export function HostBadges({ hosts, compact = false }: { hosts: Parasite['hosts']; compact?: boolean }) {
  return (
    <span className="host-badges">
      {hosts.map((h) => (
        <span key={h} className={`host-badge ${compact ? 'host-badge-sm' : ''}`}>
          {h === 'dog' ? <Dog size={13} aria-hidden /> : <Cat size={13} aria-hidden />}
          {HOST_META[h].label}
        </span>
      ))}
    </span>
  )
}

export function ParasiteCard({ parasite, headingLevel = 'h3' }: { parasite: Parasite; headingLevel?: 'h2' | 'h3' }) {
  const cat = CATEGORY_META[parasite.category]
  const risk = RISK_META[parasite.risk]
  const Heading = headingLevel
  return (
    <Link to={`/atlas/${parasite.id}`} className="parasite-card" aria-label={`查看 ${parasite.name} 的鉴别与诊疗方案`}>
      <div className="parasite-card-top">
        <ParasiteGlyph category={parasite.category} size={62} />
        <div className="parasite-card-heading">
          <div className="eyebrow-row">
            <span className="category-text" style={{ color: cat.accent }}>
              {cat.label}
            </span>
            <span className="risk-pill" style={{ color: risk.color, background: risk.bg }}>
              {risk.label}
            </span>
          </div>
          <Heading className="parasite-card-name">{parasite.name}</Heading>
          <p className="parasite-card-latin">{parasite.latin}</p>
        </div>
        <ArrowUpRight className="parasite-card-arrow" size={18} aria-hidden />
      </div>
      <p className="parasite-card-summary">{parasite.summary}</p>
      <div className="parasite-card-foot">
        <HostBadges hosts={parasite.hosts} compact />
        {parasite.zoonotic && (
          <span className="zoonotic-tag">
            <ShieldAlert size={13} aria-hidden /> 人兽共患
          </span>
        )}
      </div>
    </Link>
  )
}
