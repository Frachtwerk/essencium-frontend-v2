import { RiAddLine } from '@remixicon/react'
import { getRouteApi } from '@tanstack/react-router'
import type { SortingState, Updater } from '@tanstack/react-table'
import { useTranslation } from 'react-i18next'

import { UserRowActions } from './user-row-actions'
import { UsersFilterBar } from './users-filter-bar'

import { DataTable, type DataTableColumnDef } from '@/components/data-table'
import { PageHeader } from '@/components/layout/page-header'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { CanAccess } from '@/components/shared/can-access'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { LinkButton } from '@/components/ui/link-button'
import type { UserRepresentation } from '@/generated/client/types.gen'
import { useFindAllUsers } from '@/hooks/data/users'
import { usePermissions } from '@/hooks/use-permissions'
import { isDefaultUser } from '@/lib/default-user'
import { parseSort, serializeSort } from '@/lib/pagination'
import { RIGHTS } from '@/lib/permissions'
import { cn } from '@/lib/utils'

const route = getRouteApi('/_authenticated/users/')

// Local accounts carry source 'local'; anything else names the SSO provider.
function isSsoUser(user: UserRepresentation): boolean {
  return Boolean(user.source) && user.source !== 'local'
}

export function UsersListPage(): React.ReactElement {
  const { t } = useTranslation()
  const { page, size, name, email, roles, sort } = route.useSearch()
  const { data: usersPage } = useFindAllUsers({
    page,
    size,
    sort: [sort],
    name,
    email,
    roles,
  })
  const navigate = route.useNavigate()
  const canUpdateUsers = usePermissions().can(RIGHTS.USER_UPDATE)

  const sorting = parseSort(sort)

  function onSortingChange(updater: Updater<SortingState>): void {
    const next = typeof updater === 'function' ? updater(sorting) : updater
    void navigate({
      search: prev => ({
        ...prev,
        sort: serializeSort(next),
        page: 0,
      }),
    })
  }

  const columns: DataTableColumnDef<UserRepresentation>[] = [
    {
      // Derived column: the accessor produces the full name, used both as the
      // cell value and as TanStack's sortability signal (getCanSort needs an
      // accessor). The backend maps the `name` sort key to firstName + lastName.
      id: 'name',
      accessorFn: row =>
        [row.firstName, row.lastName].filter(Boolean).join(' '),
      header: t('users.table.name'),
      enableSorting: true,
      cell: ({ row, getValue }) => (
        <div className="flex items-center gap-2">
          <span>{getValue<string>() || '—'}</span>
          {isSsoUser(row.original) && (
            <Badge variant="outline">{row.original.source}</Badge>
          )}
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: t('users.table.email'),
      enableSorting: true,
    },
    {
      accessorKey: 'phone',
      header: t('users.table.phone'),
      enableSorting: true,
      cell: ({ row }) => row.original.phone || '—',
    },
    {
      accessorKey: 'locale',
      header: t('users.table.locale'),
      enableSorting: true,
      cell: ({ row }) => row.original.locale?.toUpperCase() || '—',
    },
    {
      id: 'roles',
      header: t('users.table.roles'),
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {(row.original.roles ?? []).map(r => (
            <Badge key={r.name} variant="secondary">
              {r.name}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      // Real field → accessorKey gives us the accessor (and thus sortability)
      // for free; the badge cell renders the value.
      accessorKey: 'enabled',
      header: t('users.table.status'),
      enableSorting: true,
      cell: ({ row }) => (
        <Badge variant={row.original.enabled ? 'default' : 'outline'}>
          {row.original.enabled
            ? t('users.status.active')
            : t('users.status.inactive')}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: () => <span className="sr-only">{t('users.table.actions')}</span>,
      enableSorting: false,
      cell: ({ row }) => <UserRowActions user={row.original} />,
    },
  ]

  return (
    <PageWrapper className="space-y-6">
      <PageHeader
        title={t('users.title')}
        actions={
          <CanAccess rights={RIGHTS.USER_CREATE}>
            <LinkButton to="/users/new" className={cn(buttonVariants())}>
              <RiAddLine className="size-4" />
              {t('users.create')}
            </LinkButton>
          </CanAccess>
        }
      />

      <UsersFilterBar />

      <DataTable
        columns={columns}
        data={usersPage.content ?? []}
        currentPage={page}
        totalPages={usersPage.totalPages ?? 0}
        totalElements={usersPage.totalElements ?? 0}
        sorting={sorting}
        onSortingChange={onSortingChange}
        onRowClick={row =>
          void navigate({
            to: '/users/$userId',
            params: { userId: String(row.original.id) },
          })
        }
        isRowClickable={row =>
          canUpdateUsers && !isDefaultUser(row.original.email)
        }
        pageSize={size}
        onPageChange={nextPage =>
          void navigate({ search: prev => ({ ...prev, page: nextPage }) })
        }
        onPageSizeChange={nextSize =>
          void navigate({
            search: prev => ({ ...prev, size: nextSize, page: 0 }),
          })
        }
      />
    </PageWrapper>
  )
}
