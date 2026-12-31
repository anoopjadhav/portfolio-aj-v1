import React from 'react'
import { useLocaleAlertBanner } from '../../../context/LocalAlertBannerContext'
import BannerContent from '../Banner/BannerContent'

const LocalBanner = () => {
    const alertBanner = useLocaleAlertBanner()

    return <BannerContent alertBanner={alertBanner} inline />
}

export default LocalBanner
