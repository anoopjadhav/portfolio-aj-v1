import React from 'react'
import { useAlertBanner } from '../../../context/AlertBannerContext'
import BannerContent from './BannerContent'

export type { AlertType as BannerStatus } from '../../../hooks/useAlertBannerState'

const Banner = () => {
    const alertBanner = useAlertBanner()

    return <BannerContent alertBanner={alertBanner} />
}

export default Banner
