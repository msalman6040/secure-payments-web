import { HttpErrorResponse } from '@angular/common/http';

/** Turns an API error into one readable sentence, including field-level validation messages. */
export function errorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Something went wrong. Please try again.';
  }
  if (error.status === 0) {
    return 'Cannot reach the server. Check that the API is running.';
  }
  const body = error.error as { message?: string; fieldErrors?: Record<string, string> } | null;
  const fields = body?.fieldErrors ? Object.entries(body.fieldErrors).map(([f, m]) => `${f} ${m}`) : [];
  if (fields.length) {
    return fields.join('; ');
  }
  return body?.message ?? `Request failed (${error.status})`;
}
