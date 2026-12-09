import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  type MutationMeta,
  type UseMutationResult,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'

import type {
  CreateData,
  CreateError,
  CreateResponse,
  DeleteData,
  DeleteError,
  DeleteResponse,
  FindAllError,
  FindByIdError,
  Options,
  PageUserRepresentation,
  TerminateData,
  TerminateError,
  TerminateResponse,
  UpdateData,
  UpdateError,
  UpdateResponse,
  UserRepresentation,
} from '@/generated/client'
import {
  createMutation,
  deleteMutation,
  findAllOptions,
  findAllQueryKey,
  findByIdOptions,
  findByIdQueryKey,
  terminateMutation,
  updateMutation,
} from '@/generated/client/@tanstack/react-query.gen'
import { authenticatedClient } from '@/lib/auth-store'
import { withMeta } from '@/lib/mutation-toast'

interface ListOptions {
  page: number
  size: number
  sort?: string[]
  name?: string
  email?: string
  roles?: string[]
}

export function getFindAllUsersQueryOptions(
  options: ListOptions,
): ReturnType<typeof findAllOptions> {
  const { page, size, sort, name, email, roles } = options
  return findAllOptions({
    client: authenticatedClient,
    query: {
      page,
      size,
      sort,
      ...(name ? { name } : {}),
      ...(email ? { email } : {}),
      ...(roles && roles.length ? { roles: roles as unknown as number[] } : {}),
    },
  })
}

export function useFindAllUsers(
  options: ListOptions,
): UseSuspenseQueryResult<PageUserRepresentation, FindAllError> {
  return useSuspenseQuery(getFindAllUsersQueryOptions(options))
}

export function getFindByIdUserQueryOptions(
  id: number,
): ReturnType<typeof findByIdOptions> {
  return findByIdOptions({ client: authenticatedClient, path: { id } })
}

export function useFindByIdUser(
  id: number,
): UseSuspenseQueryResult<UserRepresentation, FindByIdError> {
  return useSuspenseQuery(getFindByIdUserQueryOptions(id))
}

export function useCreateUser(
  meta?: MutationMeta,
): UseMutationResult<CreateResponse, CreateError, Options<CreateData>> {
  const queryClient = useQueryClient()
  return useMutation({
    ...withMeta(createMutation({ client: authenticatedClient }), meta),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: findAllQueryKey({ client: authenticatedClient }),
      })
    },
  })
}

export function useUpdateUser(
  meta?: MutationMeta,
): UseMutationResult<UpdateResponse, UpdateError, Options<UpdateData>> {
  const queryClient = useQueryClient()
  return useMutation({
    ...withMeta(updateMutation({ client: authenticatedClient }), meta),
    onSuccess: (updated, variables) => {
      queryClient.setQueryData(
        findByIdQueryKey({
          client: authenticatedClient,
          path: { id: variables.path.id },
        }),
        updated,
      )
      void queryClient.invalidateQueries({
        queryKey: findAllQueryKey({ client: authenticatedClient }),
      })
    },
  })
}

export function useDeleteUser(
  meta?: MutationMeta,
): UseMutationResult<DeleteResponse, DeleteError, Options<DeleteData>> {
  const queryClient = useQueryClient()
  return useMutation({
    ...withMeta(deleteMutation({ client: authenticatedClient }), meta),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: findAllQueryKey({ client: authenticatedClient }),
      })
    },
  })
}

export function useTerminateUser(
  meta?: MutationMeta,
): UseMutationResult<
  TerminateResponse,
  TerminateError,
  Options<TerminateData>
> {
  return useMutation(
    withMeta(terminateMutation({ client: authenticatedClient }), meta),
  )
}
