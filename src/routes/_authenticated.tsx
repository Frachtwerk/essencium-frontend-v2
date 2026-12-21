import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { Suspense, useState } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useTranslation } from 'react-i18next'

import { ContentError } from '@/components/error-fallback'
import { AppFooter } from '@/components/layout/app-footer'
import { AppHeader } from '@/components/layout/app-header'
import { AppSidebar } from '@/components/layout/app-sidebar'
import { CommandMenu } from '@/components/layout/command-menu'
import { ContentSpinner, FullPageSpinner } from '@/components/spinner'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { getAccessToken, waitForAuth } from '@/lib/auth-store'

export const Route = createFileRoute('/_authenticated')({
  beforeLoad: async ({ location }) => {
    await waitForAuth()
    if (!getAccessToken()) {
      // eslint-disable-next-line @typescript-eslint/only-throw-error
      throw redirect({ to: '/login', search: { redirect: location.href } })
    }
  },
  component: AuthenticatedLayout,
  pendingComponent: FullPageSpinner,
})

function AuthenticatedLayout(): React.ReactElement {
  const { t } = useTranslation()

  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="bg-background text-foreground ring-ring sr-only rounded-md shadow-md ring-2 outline-none focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2"
      >
        {t('navigation.skipToMainContent')}
      </a>

      <AppSidebar />

      <SidebarInset>
        <AppHeader onOpenSearch={() => setSearchOpen(true)} />

        <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />

        <div
          id="main-content"
          tabIndex={-1}
          className="flex-1 scroll-mt-(--header-height) outline-none"
        >
          <ErrorBoundary FallbackComponent={ContentError}>
            <Suspense fallback={<ContentSpinner />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </div>

        <AppFooter />
      </SidebarInset>
    </SidebarProvider>
  )
}
