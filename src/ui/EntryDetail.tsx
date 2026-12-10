import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components'
import { formatTenths } from '../domain/score'
import { participantAverage } from '../domain/results'
import type { Participant, ResultsSnapshot } from '../domain/types'
import { PillButton } from './PillButton'
import { overlayClass, sheetMotion } from './sheet'

interface Props {
  data: ResultsSnapshot
  entryId: string | null
  onClose: () => void
  onEdit?: (entryId: string) => void
}

export function EntryDetail({ data, entryId, onClose, onEdit }: Props) {
  const entry = data.entries.find((e) => e.id === entryId)
  const cell = (uid: string, cid: string) => {
    const v = data.participants.find((p) => p.uid === uid)?.scores[entryId ?? '']?.[cid]
    return v === 'skip' ? 'skipped' : typeof v === 'number' ? formatTenths(v) : '-'
  }
  const vote = (p: Participant) => participantAverage(p, entryId ?? '', data.criteria) ?? -1
  const byVote = [...data.participants].sort((a, b) => vote(b) - vote(a))
  return (
    <ModalOverlay
      isOpen={entry !== undefined}
      onOpenChange={(o) => !o && onClose()}
      isDismissable
      className={overlayClass}
    >
      <Modal
        className={`max-h-[85dvh] w-full max-w-md overflow-auto rounded-3xl bg-surface p-6 shadow-xl ${sheetMotion}`}
      >
        <Dialog className="flex flex-col gap-4 outline-none">
          <div>
            <Heading slot="title" className="text-lg font-semibold">
              {entry?.title}
            </Heading>
            {entry?.originalTitle && entry.originalTitle !== entry.title && (
              <p className="text-xs text-ink-muted">{entry.originalTitle}</p>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm tabular-nums">
              <thead>
                <tr>
                  <th className="py-1 pr-2">Person</th>
                  {data.criteria.map((c) => (
                    <th key={c.id} className="px-2 py-1">
                      {c.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byVote.map((p) => (
                  <tr key={p.uid} className="border-t border-line">
                    <td className="py-1 pr-2 font-medium">{p.name}</td>
                    {data.criteria.map((c) => (
                      <td key={c.id} className="px-2 py-1">
                        {cell(p.uid, c.id)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-col gap-2">
            {byVote
              .filter((p) => p.notes[entryId ?? ''])
              .map((p) => (
                <p key={p.uid} className="text-sm">
                  <span className="font-medium">{p.name}:</span> {p.notes[entryId ?? '']}
                </p>
              ))}
          </div>
          {onEdit && entryId && <PillButton onPress={() => onEdit(entryId)}>Edit my rating</PillButton>}
          <PillButton variant="tertiary" onPress={onClose}>
            Close
          </PillButton>
        </Dialog>
      </Modal>
    </ModalOverlay>
  )
}
