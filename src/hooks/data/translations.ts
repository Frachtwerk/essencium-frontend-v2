import {
  type DefaultError,
  useMutation,
  useQueryClient,
  useSuspenseQuery,
  type UseMutationResult,
  type UseSuspenseQueryResult,
} from '@tanstack/react-query'

import type {
  DeleteTranslationData,
  Options,
  UpdateSingleTranslationData,
  UpdateSingleTranslationResponse,
} from '@/generated/client'
import {
  deleteTranslationMutation,
  getTranslationFileOptions,
  updateSingleTranslationMutation,
} from '@/generated/client/@tanstack/react-query.gen'
import { authenticatedClient } from '@/lib/auth-store'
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
): UseSuspenseQueryResult<TranslationEntry[], DefaultError> {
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

export function useUpdateTranslation(): UseMutationResult<
  UpdateSingleTranslationResponse,
  DefaultError,
  Options<UpdateSingleTranslationData>
> {
  const invalidate = useInvalidateTranslations()
  return useMutation({
    ...updateSingleTranslationMutation({
      client: authenticatedClient,
      bodySerializer: body => body,
    }),
    onSuccess: invalidate,
  })
}

export function useDeleteTranslation(): UseMutationResult<
  unknown,
  DefaultError,
  Options<DeleteTranslationData>
> {
  const invalidate = useInvalidateTranslations()
  return useMutation({
    ...deleteTranslationMutation({ client: authenticatedClient }),
    onSuccess: invalidate,
  })
}
