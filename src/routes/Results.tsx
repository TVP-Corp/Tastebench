import { useMemo, useState } from 'react'
import {
  Button,
  Dialog,
  Heading,
  Input,
  Label,
  Modal,
  ModalOverlay,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  TextField,
} from 'react-aria-components'
import { useNavigate } from 'react-router'
import { firstIncompleteIndex, participantProgress } from '../domain/progress'
import { computeResults } from '../domain/results'
import { lockRoom, renameEntry } from '../firebase/rooms'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { DiscardRoom } from '../ui/DiscardRoom'
import { EntryDetail } from '../ui/EntryDetail'
import { ParticipantList } from '../ui/ParticipantList'
import { PeopleIcon } from '../ui/PeopleIcon'
import { PillButton } from '../ui/PillButton'
import { RankingList } from '../ui/RankingList'
import { Screen } from '../ui/Screen'
import { ShareCard } from '../ui/ShareCard'
import { overlayClass, sheetMotion } from '../ui/sheet'
import { useDocumentTitle } from '../ui/useDocumentTitle'
import { useRoomContext } from './RoomContext'

const tabClass =
  'flex min-h-11 cursor-pointer items-center whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-3 text-sm font-medium text-ink-muted outline-none transition-colors not-data-[selected]:data-[hovered]:bg-ink/5 data-[selected]:border-brand-600 data-[selected]:text-brand-700 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ink'
const fail = (err: unknown) => console.error(err)

export default function Results() {
  const { room, participants, participantsLoaded, me, isCreator, code } = useRoomContext()
  const navigate = useNavigate()
  useDocumentTitle('Results')
  const [openId, setOpenId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const [locking, setLocking] = useState(false)
  const [people, setPeople] = useState(false)
  const [sharing, setSharing] = useState(false)
  const [noticeSeen, setNoticeSeen] = useState(false)

  const locked = room?.status === 'locked'
  const data = useMemo(() => {
    if (!room) return null
    if (locked) return room.results
    return computeResults(room.entries, room.criteria, participants)
  }, [room, participants, locked])
  if (!room || !data) return null

  const editable = isCreator && !locked
  const incomplete = participants.filter((p) => {
    const { done, total } = participantProgress(p, room.entries, room.criteria)
    return done < total
  })
  const startEdit = (id: string) => {
    setDraft(room.entries.find((e) => e.id === id)?.title ?? '')
    setEditId(id)
  }
  const save = () => {
    const title = draft.trim()
    if (!title || !editId) return
    renameEntry(code, room.entries, editId, title).catch(fail)
    setEditId(null)
  }
  const confirmLock = () => {
    setLocking(false)
    lockRoom(code, computeResults(room.entries, room.criteria, participants)).catch(fail)
  }
  const action = editable
    ? (r: { entryId: string; title: string }) => (
        <Button
          aria-label={`Edit title of ${r.title}`}
          onPress={() => startEdit(r.entryId)}
          className="mr-1 flex size-11 items-center justify-center rounded-full outline-none transition-colors data-[hovered]:bg-ink/5 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ink"
        >
          ✎
        </Button>
      )
    : undefined

  return (
    <Screen
      title={room.name}
      subtitle={locked ? 'Final results' : 'Preview results'}
      onBack={() => navigate('/')}
      backLabel="Home"
      actions={
        !locked && (
          <Button
            aria-label="Participants"
            onPress={() => setPeople(true)}
            className="flex size-11 items-center justify-center rounded-full text-xl outline-none transition-colors data-[hovered]:bg-ink/5 data-[focus-visible]:ring-2 data-[focus-visible]:ring-ink"
          >
            <PeopleIcon className="size-6" />
          </Button>
        )
      }
      footer={
        <div className="flex flex-col gap-2">
          <PillButton variant="tertiary" onPress={() => setSharing(true)}>
            Share room code
          </PillButton>
          {!locked && me && (
            <PillButton
              variant="tertiary"
              onPress={() => navigate(`/r/${code}/rate/${firstIncompleteIndex(me, room.entries, room.criteria)}`)}
            >
              Edit my ratings
            </PillButton>
          )}
          {editable && (
            <>
              <PillButton onPress={() => setLocking(true)}>Lock results</PillButton>
              <DiscardRoom onLeave={() => navigate('/')} />
            </>
          )}
        </div>
      }
    >
      <Tabs>
        <TabList aria-label="Rankings" className="mb-3 flex gap-1 overflow-x-auto">
          <Tab id="overall" className={tabClass}>
            Overall
          </Tab>
          {data.criteria.map((c) => (
            <Tab key={c.id} id={c.id} className={tabClass}>
              {c.title}
            </Tab>
          ))}
        </TabList>
        <TabPanel id="overall" className="outline-none">
          <RankingList rows={data.overall} onOpen={setOpenId} renderAction={action} />
        </TabPanel>
        {data.criteria.map((c) => (
          <TabPanel key={c.id} id={c.id} className="outline-none">
            <RankingList rows={data.byCriterion[c.id] ?? []} onOpen={setOpenId} renderAction={action} />
          </TabPanel>
        ))}
      </Tabs>

      <EntryDetail
        data={data}
        entryId={openId}
        onClose={() => setOpenId(null)}
        onEdit={
          !locked && me ? (id) => navigate(`/r/${code}/rate/${room.entries.findIndex((e) => e.id === id)}`) : undefined
        }
      />

      <ModalOverlay
        isOpen={editId !== null}
        onOpenChange={(o) => !o && setEditId(null)}
        isDismissable
        className={overlayClass}
      >
        <Modal className={`w-full max-w-sm rounded-3xl bg-surface p-6 shadow-xl ${sheetMotion}`}>
          <Dialog className="flex flex-col gap-4 outline-none">
            <Heading slot="title" className="text-lg font-semibold">
              Edit title
            </Heading>
            <TextField value={draft} onChange={setDraft} className="flex flex-col gap-1">
              <Label className="text-sm">Title</Label>
              <Input className="min-h-11 rounded-xl border border-line-strong px-3 outline-none data-[focus-visible]:ring-2 data-[focus-visible]:ring-ink" />
            </TextField>
            <PillButton isDisabled={draft.trim() === ''} onPress={save}>
              Save
            </PillButton>
            <PillButton variant="tertiary" onPress={() => setEditId(null)}>
              Cancel
            </PillButton>
          </Dialog>
        </Modal>
      </ModalOverlay>

      <ConfirmDialog
        isOpen={locking}
        title="Lock results?"
        body={
          <>
            <p>Titles and ratings cannot change after lock.</p>
            {incomplete.length > 0 && <p className="mt-2">Not complete: {incomplete.map((p) => p.name).join(', ')}.</p>}
          </>
        }
        confirmLabel="Lock results"
        onCancel={() => setLocking(false)}
        onConfirm={confirmLock}
      />

      <ConfirmDialog
        isOpen={participantsLoaded && !me && !isCreator && !noticeSeen}
        title="You are viewing a closed room"
        body="Ratings are final. You can look at the results, but you cannot rate."
        confirmLabel="OK"
        onCancel={() => navigate('/')}
        onConfirm={() => setNoticeSeen(true)}
      />

      <ModalOverlay isOpen={sharing} onOpenChange={setSharing} isDismissable className={overlayClass}>
        <Modal className={`w-full max-w-sm rounded-3xl bg-surface p-6 shadow-xl ${sheetMotion}`}>
          <Dialog aria-label="Share room code" className="flex flex-col gap-4 outline-none">
            <ShareCard />
            <p className="text-center text-sm text-ink-muted">
              The room is closed, so new people can see the results but cannot join.
            </p>
            <PillButton variant="tertiary" onPress={() => setSharing(false)}>
              Done
            </PillButton>
          </Dialog>
        </Modal>
      </ModalOverlay>

      <ModalOverlay isOpen={people} onOpenChange={setPeople} isDismissable className={overlayClass}>
        <Modal
          className={`max-h-[85dvh] w-full max-w-sm overflow-auto rounded-3xl bg-surface p-6 shadow-xl ${sheetMotion}`}
        >
          <Dialog aria-label="Participants" className="outline-none">
            <ParticipantList onLeave={() => navigate('/')} />
          </Dialog>
        </Modal>
      </ModalOverlay>
    </Screen>
  )
}
