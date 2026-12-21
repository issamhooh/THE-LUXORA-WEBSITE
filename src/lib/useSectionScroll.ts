import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/**
 * Scrolls to a section on the home page. When called from another route,
 * navigates to `/?section=<id>` and lets HomePage finish the scroll once mounted.
 */
export function useSectionScroll(): (sectionId: string) => void {
  const navigate = useNavigate()
  const location = useLocation()
  return useCallback(
    (sectionId: string) => {
      if (location.pathname === '/') {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else {
        navigate(`/?section=${sectionId}`)
      }
    },
    [location.pathname, navigate]
  )
}
