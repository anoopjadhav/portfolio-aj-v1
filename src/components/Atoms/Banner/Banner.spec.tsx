import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import AlertBannerProvider, {
    useAlertBanner,
} from '../../../context/AlertBannerContext'
import TranslationSeed from '../../../testUtils/TranslationSeed'

const Controls = () => {
    const { showAlertBanner } = useAlertBanner()
    return (
        <>
            <button onClick={() => showAlertBanner('success', 'Sent')}>
                Show success
            </button>
            <button onClick={() => showAlertBanner('error', 'Failed')}>
                Show error
            </button>
            <button onClick={() => showAlertBanner('warning', 'Caution')}>
                Show warning
            </button>
            <button onClick={() => showAlertBanner('info', 'Information')}>
                Show info
            </button>
        </>
    )
}

describe('Banner', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    const setup = () =>
        render(
            <TranslationSeed>
                <AlertBannerProvider>
                    <Controls />
                </AlertBannerProvider>
            </TranslationSeed>
        )

    it('dismisses success after six seconds and restarts for a new alert', () => {
        setup()
        fireEvent.click(screen.getByText('Show success'))
        act(() => vi.advanceTimersByTime(5000))
        expect(screen.getByRole('status')).toHaveTextContent('Sent')

        fireEvent.click(screen.getByText('Show success'))
        act(() => vi.advanceTimersByTime(5999))
        expect(screen.getByRole('status')).toBeInTheDocument()
        act(() => vi.advanceTimersByTime(1))
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it('keeps errors visible and cancels the previous success timer', () => {
        setup()
        fireEvent.click(screen.getByText('Show success'))
        fireEvent.click(screen.getByText('Show error'))
        act(() => vi.advanceTimersByTime(6000))
        expect(screen.getByRole('alert')).toHaveTextContent('Failed')
    })

    it('allows manual dismissal before the countdown ends', () => {
        setup()
        fireEvent.click(screen.getByText('Show success'))
        fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })

    it.each([
        ['warning', 'Caution'],
        ['info', 'Information'],
    ])('keeps %s messages visible until dismissed', (type, message) => {
        setup()
        fireEvent.click(screen.getByText(`Show ${type}`))
        act(() => vi.advanceTimersByTime(6000))
        expect(screen.getByRole('status')).toHaveTextContent(message)
        expect(screen.getByRole('status')).toHaveClass(`${type}-banner`)
        fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
    })
})
