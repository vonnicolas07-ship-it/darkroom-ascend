import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HoldConfirm } from '@/components/playground/motion-controls'

describe('continuous hold confirmation', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => { cleanup(); vi.useRealTimers() })
  it('does not confirm when released before 1.2 seconds', () => {
    render(<HoldConfirm />)
    const control = screen.getByRole('button', { name: 'Hold to delete' })
    fireEvent.keyDown(control, { key: ' ' })
    act(() => vi.advanceTimersByTime(1199))
    fireEvent.keyUp(control, { key: ' ' })
    act(() => vi.advanceTimersByTime(1500))
    expect(screen.queryByRole('button', { name: 'Deletion confirmed' })).not.toBeInTheDocument()
  })
  it('confirms only after a continuous 1.2 second hold', () => {
    render(<HoldConfirm />)
    fireEvent.keyDown(screen.getByRole('button', { name: 'Hold to delete' }), { key: 'Enter' })
    act(() => vi.advanceTimersByTime(1199))
    expect(screen.queryByRole('button', { name: 'Deletion confirmed' })).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(1))
    expect(screen.getByRole('button', { name: 'Deletion confirmed' })).toBeInTheDocument()
  })
  it('requires a fresh hold after cancellation, and cancels on blur', () => {
    render(<HoldConfirm />)
    const control = screen.getByRole('button', { name: 'Hold to delete' })
    fireEvent.keyDown(control, { key: 'Enter' })
    act(() => vi.advanceTimersByTime(800))
    fireEvent.blur(control)
    fireEvent.keyDown(control, { key: 'Enter' })
    act(() => vi.advanceTimersByTime(800))
    expect(screen.queryByRole('button', { name: 'Deletion confirmed' })).not.toBeInTheDocument()
    act(() => vi.advanceTimersByTime(400))
    expect(screen.getByRole('button', { name: 'Deletion confirmed' })).toBeInTheDocument()
  })
})
