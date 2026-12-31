import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LocalAlertBannerProvider, {
    useLocaleAlertBanner,
} from '../../../context/LocalAlertBannerContext'
import TranslationSeed from '../../../testUtils/TranslationSeed'
import LocalBanner from './LocalBanner'

const Controls = () => {
    const { showAlertBanner } = useLocaleAlertBanner()
    return (
        <>
            <button onClick={() => showAlertBanner('success', 'Sent')}>
                Show success
            </button>
            <button onClick={() => showAlertBanner('error', 'Failed')}>
                Show error
            </button>
            <LocalBanner />
        </>
    )
}

describe('LocalBanner', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    it('dismisses success after six seconds but leaves errors visible', () => {
        render(
            <TranslationSeed>
                <LocalAlertBannerProvider>
                    <Controls />
                </LocalAlertBannerProvider>
            </TranslationSeed>
        )

        fireEvent.click(screen.getByText('Show success'))
        expect(screen.getByRole('status')).toHaveClass('banner--inline')
        act(() => vi.advanceTimersByTime(5999))
        expect(screen.getByRole('status')).toHaveTextContent('Sent')
        act(() => vi.advanceTimersByTime(1))
        expect(screen.queryByRole('status')).not.toBeInTheDocument()

        fireEvent.click(screen.getByText('Show error'))
        act(() => vi.advanceTimersByTime(6000))
        expect(screen.getByRole('alert')).toHaveTextContent('Failed')
        fireEvent.click(screen.getByRole('button', { name: /dismiss/i }))
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
})
