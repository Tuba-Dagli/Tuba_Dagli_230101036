// Tutarlı hata gövdesi: { error: { code, message, status } }
import type { ApiErrorBody, ApiErrorCode } from '../../types'

export class HttpError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: ApiErrorCode,
    message: string
  ) {
    super(message)
  }

  toBody(): ApiErrorBody {
    return { error: { code: this.code, message: this.message, status: this.status } }
  }
}

export const notFound = (what: string): HttpError => new HttpError(404, 'NOT_FOUND', `${what} bulunamadı.`)

export const badRequest = (message: string): HttpError => new HttpError(400, 'BAD_REQUEST', message)
