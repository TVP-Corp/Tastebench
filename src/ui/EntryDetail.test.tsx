import { render, screen, within } from '@testing-library/react'
import { computeResults } from '../domain/results'
import type { Item, Participant, Scores } from '../domain/types'
import { EntryDetail } from './EntryDetail'

const criteria = [
  { id: 'c1', title: 'Smell' },
  { id: 'c2', title: 'Flavor' },
]
const p = (uid: string, scores: Scores[string], note = ''): Participant => ({
  uid,
  name: uid,
  scores: { e1: scores },
  notes: note ? { e1: note } : {},
})
// Join order a, b, c, d; vote order b, d, a, then c (all skipped).
const people = [
  p('a', { c1: 20, c2: 20 }, 'note a'),
  p('b', { c1: 90, c2: 80 }, 'note b'),
  p('c', { c1: 'skip', c2: 'skip' }, 'note c'),
  p('d', { c1: 50, c2: 50 }, 'note d'),
]

function renderDetail(entries: Item[] = [{ id: 'e1', title: 'Pizza' }]) {
  const data = computeResults(entries, criteria, people)
  render(<EntryDetail data={data} entryId="e1" onClose={() => {}} />)
  return within(screen.getByRole('dialog'))
}

describe('EntryDetail', () => {
  it('lists people and notes by vote, high to low, all skipped last', () => {
    const d = renderDetail()
    const rows = d.getAllByRole('row').slice(1)
    expect(rows.map((r) => within(r).getAllByRole('cell')[0].textContent)).toEqual(['b', 'd', 'a', 'c'])
    expect(d.getAllByText(/^note/, { selector: 'p' }).map((n) => n.textContent)).toEqual([
      'b: note b',
      'd: note d',
      'a: note a',
      'c: note c',
    ])
  })

  it('shows the original title under the heading after a rename', () => {
    const d = renderDetail([{ id: 'e1', title: 'Pizza', originalTitle: 'Margherita' }])
    expect(d.getByText('Margherita')).toHaveClass('text-ink-muted')
  })

  it('hides an original title that equals the title', () => {
    const d = renderDetail([{ id: 'e1', title: 'Pizza', originalTitle: 'Pizza' }])
    expect(d.getAllByText('Pizza')).toHaveLength(1)
  })
})
