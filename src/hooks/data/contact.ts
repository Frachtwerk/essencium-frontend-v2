import {
  useMutation,
  type MutationMeta,
  type UseMutationResult,
} from '@tanstack/react-query'

import type {
  Options,
  SendContactRequestData,
  SendContactRequestError,
} from '@/generated/client'
import { sendContactRequestMutation } from '@/generated/client/@tanstack/react-query.gen'
import { authenticatedClient } from '@/lib/auth-store'
import { withMeta } from '@/lib/mutation-toast'

export function useSendContactRequest(
  meta?: MutationMeta,
): UseMutationResult<
  unknown,
  SendContactRequestError,
  Options<SendContactRequestData>
> {
  return useMutation(
    withMeta(sendContactRequestMutation({ client: authenticatedClient }), meta),
  )
}
