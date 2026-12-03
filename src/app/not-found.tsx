// The 404 of any unknown address, and of the panel for who may not open it: the same page as in the store,
// which tells nothing about what is there.
import { SiteFrame } from '@/features/shell/components/SiteFrame'
import NotFound from './(site)/not-found'

/** The 404 page with the site's header and footer. */
export default function UnknownAddress() {
  return (
    <SiteFrame>
      <NotFound />
    </SiteFrame>
  )
}
