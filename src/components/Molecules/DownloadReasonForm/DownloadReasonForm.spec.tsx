import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import React, { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AlertBannerProvider from '../../../context/AlertBannerContext'
import LocalAlertBannerProvider from '../../../context/LocalAlertBannerContext'
import axiosInstance from '../../../helpers/axios'
import TranslationSeed from '../../../testUtils/TranslationSeed'
import DownloadReasonForm from './DownloadReasonForm'

vi.mock('../../../helpers/axios')

const mockOnDownload = vi.fn()
const mockOnCloseDialog = vi.fn()

const ComponentUnderTest = () => {
    const [isOpen, setOpen] = useState(true)
    return (
        <TranslationSeed>
            <AlertBannerProvider>
                {isOpen && (
                    <LocalAlertBannerProvider>
                        <DownloadReasonForm
                            onDownload={mockOnDownload}
                            closeDialog={() => {
                                mockOnCloseDialog()
                                setOpen(false)
                            }}
                        />
                    </LocalAlertBannerProvider>
                )}
            </AlertBannerProvider>
        </TranslationSeed>
    )
}

describe('<DownloadReasonForm/>', () => {
    afterEach(() => {
        vi.clearAllMocks()
    })

    it('shows translated validation errors without starting a download', async () => {
        render(<ComponentUnderTest />)

        fireEvent.click(screen.getByRole('button', { name: /Download/i }))

        expect(
            await screen.findByText('Please enter your Full Name')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Please enter your Email Address')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Please enter your Message')
        ).toBeInTheDocument()
        expect(axiosInstance.post).not.toHaveBeenCalled()
        expect(mockOnDownload).not.toHaveBeenCalled()
        expect(mockOnCloseDialog).not.toHaveBeenCalled()
    })

    it('keeps the success banner visible after the dialog closes', async () => {
        vi.spyOn(axiosInstance, 'post').mockResolvedValue({
            data: { msg: 'success' },
        })
        render(<ComponentUnderTest />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'John Doe' },
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText(/Message/i), {
            target: { value: 'Hello, world!' },
        })

        fireEvent.click(screen.getByRole('button', { name: /Download/i }))

        await waitFor(() =>
            expect(screen.getByTestId('banner')).toBeInTheDocument()
        )

        expect(screen.getByTestId('banner')).toHaveTextContent(
            /Message sent successfully/i
        )

        expect(mockOnDownload).toBeCalled()
        expect(mockOnCloseDialog).toBeCalled()
        expect(screen.queryByLabelText(/Full Name/i)).not.toBeInTheDocument()
        expect(screen.getByTestId('banner')).not.toHaveClass('banner--inline')
    })

    it('shows error banner after failed submission', async () => {
        vi.spyOn(axiosInstance, 'post').mockResolvedValue({
            data: { msg: 'fail' },
        })

        render(<ComponentUnderTest />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'John Doe' },
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText(/Message/i), {
            target: { value: 'Hello, world!' },
        })
        fireEvent.click(screen.getByRole('button', { name: /Download/i }))

        await waitFor(() =>
            expect(screen.getByTestId('banner')).toBeInTheDocument()
        )

        expect(screen.getByTestId('banner')).toHaveTextContent(
            /Sorry, we couldn't send your message. Please try again later./i
        )

        expect(mockOnDownload).not.toBeCalled()
        expect(mockOnCloseDialog).not.toBeCalled()
    })

    it('keeps the dialog open without showing success if the download fails', async () => {
        vi.spyOn(axiosInstance, 'post').mockResolvedValue({
            data: { msg: 'success' },
        })
        mockOnDownload.mockRejectedValueOnce(new Error('Download failed'))
        render(<ComponentUnderTest />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'John Doe' },
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText(/Message/i), {
            target: { value: 'Hello, world!' },
        })
        fireEvent.click(screen.getByRole('button', { name: /Download/i }))

        expect(await screen.findByRole('alert')).toHaveClass('banner--inline')
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(mockOnCloseDialog).not.toHaveBeenCalled()
    })

    it('shows error banner after api fails', async () => {
        vi.spyOn(axiosInstance, 'post').mockRejectedValue('Error')

        render(<ComponentUnderTest />)

        fireEvent.change(screen.getByLabelText(/Full Name/i), {
            target: { value: 'John Doe' },
        })
        fireEvent.change(screen.getByLabelText(/Email Address/i), {
            target: { value: 'john@example.com' },
        })
        fireEvent.change(screen.getByLabelText(/Message/i), {
            target: { value: 'Hello, world!' },
        })
        fireEvent.click(screen.getByRole('button', { name: /Download/i }))

        await waitFor(() =>
            expect(screen.getByTestId('banner')).toBeInTheDocument()
        )

        expect(screen.getByTestId('banner')).toHaveTextContent(
            /Sorry, we couldn't send your message. Please try again later./i
        )
    })
})
