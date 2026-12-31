import React, { useEffect } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react'
import { AlertBannerState, AlertType } from '../../../hooks/useAlertBannerState'
import DismissButton from '../DismissButton/DismissButton'
import './Banner.css'

const SUCCESS_DURATION_MS = 6000

const icons: Record<AlertType, typeof CircleCheck> = {
    success: CircleCheck,
    error: CircleAlert,
    warning: TriangleAlert,
    info: Info,
}

const BannerContent = ({
    alertBanner,
    inline = false,
}: {
    alertBanner: AlertBannerState
    inline?: boolean
}) => {
    const { type, message, alertId, isAlertBannerVisible, hideAlertBanner } =
        alertBanner

    useEffect(() => {
        if (!isAlertBannerVisible || type !== 'success') return

        const timer = window.setTimeout(hideAlertBanner, SUCCESS_DURATION_MS)
        return () => window.clearTimeout(timer)
    }, [alertId, hideAlertBanner, isAlertBannerVisible, type])

    if (!isAlertBannerVisible) return null

    const Icon = icons[type]

    return (
        <div
            className={`banner ${inline ? 'banner--inline' : ''} ${type}-banner`}
            role={type === 'error' ? 'alert' : 'status'}
            data-testid="banner"
        >
            <Icon className="banner-icon" aria-hidden="true" />
            <div className="banner-text">{message}</div>
            <DismissButton onClick={hideAlertBanner} />
            {type === 'success' && (
                <div className="banner-progress" aria-hidden="true">
                    <div
                        key={alertId}
                        className="banner-progress-fill"
                        style={{
                            animationDuration: `${SUCCESS_DURATION_MS}ms`,
                        }}
                    />
                </div>
            )}
        </div>
    )
}

export default BannerContent
