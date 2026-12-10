import { render, screen } from '@testing-library/react'
import { RoomContext, type RoomContextValue } from '../routes/RoomContext'
import { ShareCard } from './ShareCard'

describe('ShareCard', () => {
  it('shows a QR code for the room link above Copy link', () => {
    render(
      <RoomContext.Provider value={{ code: 'ABC234' } as RoomContextValue}>
        <ShareCard />
      </RoomContext.Provider>,
    )
    const qr = screen.getByRole('img', { name: 'QR code for the room link' })
    expect(qr.querySelector('path')).not.toBeNull()
    const copy = screen.getByRole('button', { name: 'Copy link' })
    expect(qr.compareDocumentPosition(copy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})
