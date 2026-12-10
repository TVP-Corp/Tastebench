import { useEffect, useState } from 'react'
import type { Participant, Room } from '../domain/types'
import { subscribeParticipants, subscribeRoom } from './rooms'
import { useAuth } from './useAuth'

export function useRoom(code: string): {
  room: Room | null | undefined
  participants: Participant[]
  participantsLoaded: boolean
  me: Participant | null
  isCreator: boolean
  error: Error | null
} {
  const uid = useAuth()
  const [room, setRoom] = useState<Room | null | undefined>(undefined)
  const [participants, setParticipants] = useState<Participant[]>([])
  const [participantsLoaded, setParticipantsLoaded] = useState(false)
  const [error, setError] = useState<Error | null>(null)
  useEffect(() => {
    setRoom(undefined)
    setParticipants([])
    setParticipantsLoaded(false)
    setError(null)
    if (!uid || !code) return
    const offRoom = subscribeRoom(code, setRoom, setError)
    const offParts = subscribeParticipants(
      code,
      (ps) => {
        setParticipants(ps)
        setParticipantsLoaded(true)
      },
      setError,
    )
    return () => {
      offRoom()
      offParts()
    }
  }, [code, uid])
  const me = participants.find((p) => p.uid === uid) ?? null
  return { room, participants, participantsLoaded, me, isCreator: !!room && room.creatorUid === uid, error }
}
