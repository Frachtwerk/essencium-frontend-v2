import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  type MutationMeta,
  type UseMutationResult,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'

import type {
  DeleteTranslationData,
  DeleteTranslationError,
  GetTranslationFileError,
  Options,
  UpdateSingleTranslationData,
  UpdateSingleTranslationError,
  UpdateSingleTranslationResponse,
} from '@/generated/client'
import {
  deleteTranslationMutation,
  getTranslationFileOptions,
  updateSingleTranslationMutation,
} from '@/generated/client/@tanstack/react-query.gen'
import { authenticatedClient } from '@/lib/auth-store'
import { withMeta } from '@/lib/mutation-toast'
import {
  parseTranslationFile,
  TRANSLATION_LOCALES,
  type TranslationEntry,
  type TranslationLocale,
} from '@/lib/translations'

export function getTranslationsQueryOptions(
  locale: TranslationLocale,
): ReturnType<typeof getTranslationFileOptions> {
  return getTranslationFileOptions({
    client: authenticatedClient,
    path: { locale },
    query: { type: 'json' },
    parseAs: 'json',
  })
}

export function useTranslations(
  locale: TranslationLocale,
): UseSuspenseQueryResult<TranslationEntry[], GetTranslationFileError> {
  return useSuspenseQuery({
    ...getTranslationsQueryOptions(locale),
    select: parseTranslationFile,
  })
}

function useInvalidateTranslations(): () => void {
  const queryClient = useQueryClient()
  return () => {
    for (const locale of TRANSLATION_LOCALES) {
      void queryClient.invalidateQueries({
        queryKey: getTranslationsQueryOptions(locale).queryKey,
      })
    }
  }
}

export function useUpdateTranslation(
  meta?: MutationMeta,
): UseMutationResult<
  UpdateSingleTranslationResponse,
  UpdateSingleTranslationError,
  Options<UpdateSingleTranslationData>
> {
  const invalidate = useInvalidateTranslations()
  return useMutation({
    ...withMeta(
      updateSingleTranslationMutation({
        client: authenticatedClient,
        bodySerializer: body => body,
      }),
      meta,
    ),
    onSuccess: invalidate,
  })
}

export function useDeleteTranslation(
  meta?: MutationMeta,
): UseMutationResult<
  unknown,
  DeleteTranslationError,
  Options<DeleteTranslationData>
> {
  const invalidate = useInvalidateTranslations()
  return useMutation({
    ...withMeta(
      deleteTranslationMutation({ client: authenticatedClient }),
      meta,
    ),
    onSuccess: invalidate,
  })
}
