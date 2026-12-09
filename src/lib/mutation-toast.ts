import type { MutationMeta } from '@tanstack/react-query'
import type { ParseKeys } from 'i18next'
import { toast } from 'sonner'

import i18n from '@/lib/i18n'

/**
 * `false` hides the toast. A string is translated if it is an i18n key,
 * otherwise shown as is. A function receives the data/error and returns the text.
 */
export type ToastMeta<T> = false | string | ((value: T) => string)

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      /** HTTP method, set automatically by the generated Hey-API mutations. */
      method?: string
      successToast?: ToastMeta<unknown>
      errorToast?: ToastMeta<Error>
    }
  }
}

const SUCCESS_BY_METHOD: Record<string, ParseKeys> = {
  post: 'toast.created',
  put: 'toast.updated',
  patch: 'toast.updated',
  delete: 'toast.deleted',
}

const ERROR_BY_METHOD: Record<string, ParseKeys> = {
  post: 'toast.createFailed',
  put: 'toast.updateFailed',
  patch: 'toast.updateFailed',
  delete: 'toast.deleteFailed',
}

/**
 * The backend's message for the error toast description: `message` of its
 * error body, else `detail` (ProblemDetail). Hey-API throws that body as a plain
 * object; own `Error`s (`ApiError`, network errors) are skipped because their
 * messages are technical.
 */
function apiMessage(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null || error instanceof Error) {
    return undefined
  }

  if (
    'message' in error &&
    typeof error.message === 'string' &&
    error.message
  ) {
    return error.message
  }

  if ('detail' in error && typeof error.detail === 'string' && error.detail) {
    return error.detail
  }

  return undefined
}

function resolveText<T>(meta: Exclude<ToastMeta<T>, false>, value: T): string {
  if (typeof meta === 'function') return meta(value)

  return i18n.t(meta, { defaultValue: meta })
}

export function showSuccessToast(
  meta: ToastMeta<unknown> | undefined,
  method: string | undefined,
  data: unknown,
): void {
  if (meta === false) return
  toast.success(
    meta === undefined
      ? i18n.t(SUCCESS_BY_METHOD[method ?? ''] ?? 'toast.success')
      : resolveText(meta, data),
  )
}

export function showErrorToast(
  meta: ToastMeta<Error> | undefined,
  method: string | undefined,
  error: Error,
): void {
  if (meta === false) return
  toast.error(
    meta === undefined
      ? i18n.t(ERROR_BY_METHOD[method ?? ''] ?? 'toast.failed')
      : resolveText(meta, error),
    { description: apiMessage(error) },
  )
}

/** Merges a caller's `meta` over the generated one (which carries the HTTP method). */
export function withMeta<T extends { meta?: MutationMeta }>(
  options: T,
  meta?: MutationMeta,
): T {
  return { ...options, meta: { ...options.meta, ...meta } }
}
