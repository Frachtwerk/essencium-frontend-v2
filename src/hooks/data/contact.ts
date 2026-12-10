import {
  type DefaultError,
  useMutation,
  type UseMutationResult,
} from '@tanstack/react-query'

import type { Options, SendContactRequestData } from '@/generated/client'
import { sendContactRequestMutation } from '@/generated/client/@tanstack/react-query.gen'
import { authenticatedClient } from '@/lib/auth-store'

export function useSendContactRequest(): UseMutationResult<
  unknown,
  DefaultError,
  Options<SendContactRequestData>
> {
  return useMutation(
    sendContactRequestMutation({ client: authenticatedClient }),
  )
}
