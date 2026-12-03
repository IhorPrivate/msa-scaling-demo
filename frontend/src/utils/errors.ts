/** Shape of an axios error, checked structurally so that axios stays inside services/. */
interface HttpErrorLike {
  isAxiosError: true;
  code?: string;
  response?: { status: number; data?: unknown };
}

function isHttpError(error: unknown): error is HttpErrorLike {
  return typeof error === 'object' && error !== null && (error as { isAxiosError?: unknown }).isAxiosError === true;
}

/** HTTP status of a failed request, or null when the server did not answer. */
export function httpStatus(error: unknown): number | null {
  return isHttpError(error) && error.response ? error.response.status : null;
}

/** `detail` or `title` of a Spring ProblemDetail body, if there is one. */
function problemText(data: unknown): string | null {
  if (typeof data !== 'object' || data === null) {
    return null;
  }
  const { detail, title } = data as { detail?: unknown; title?: unknown };
  if (typeof detail === 'string' && detail !== '') {
    return detail;
  }
  return typeof title === 'string' && title !== '' ? title : null;
}

function statusText(status: number): string {
  if (status === 404) return 'Не знайдено (404).';
  if (status === 409) return 'Конфлікт даних (409).';
  if (status === 502 || status === 503 || status === 504) {
    return `Сервіс недоступний (${status}): репліка ще стартує, перевантажена або зупинена.`;
  }
  if (status >= 500) return `Помилка на сервері (${status}).`;
  if (status >= 400) return `Сервер відхилив запит (${status}).`;
  return `Неочікувана відповідь сервера (${status}).`;
}

/** Readable Ukrainian message for any error thrown by a service call. */
export function toErrorMessage(error: unknown): string {
  if (isHttpError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      return 'Сервер не відповів вчасно (тайм-аут 30 с).';
    }
    if (!error.response) {
      return 'Немає зв’язку з сервером. Перевірте, що edge запущено.';
    }
    const detail = problemText(error.response.data);
    const text = statusText(error.response.status);
    return detail ? `${text} ${detail}` : text;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Невідома помилка.';
}
