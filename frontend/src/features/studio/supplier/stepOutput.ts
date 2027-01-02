import type { NodeId, Row, Tracker } from './types'

export const systems = {
  ariba:'SAP Ariba', risk:'Risk platform', suppliers:'Supplier register', mail:'Email',
}

export function sourceDocs(rows: Row[], system: string) {
  return rows.flatMap(row=>row.sources.filter(source=>source.system===system))
}

// Project the same committed evidence as the run trace, including empty filters.
// Never substitute the final sheet for an earlier step with missing evidence.
export function trackerOutput(state: Pick<Tracker, 'evidence'>, id: NodeId): string[] | undefined {
  if (id==='sheet' || id==='gmail' || id==='send') return
  const evidence=state.evidence
  const rows=evidence?.[id] ?? evidence?.join
  if (!rows) return
  if (id==='extract') return rows.map(row=>row.id+' · '+row.contract)
  if (id==='summary') return sourceDocs(rows,systems.mail).map(doc=>doc.summary)
  if (id==='ariba'||id==='risk'||id==='suppliers'||id==='mail')
    return sourceDocs(rows,systems[id]).map(doc=>doc.id+' · '+doc.summary)
  return evidence?.[id]?.map(row=>[
    [row.id, row.supplier, row.status].join(' · '),
    [row.contract, row.risk, row.owner, row.days+' d'].join(' | '),
    row.next,
  ].join('\n'))
}
