export type ActionErrorCode =
  | "VALIDATION"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FEED_UNAVAILABLE"
  | "UNEXPECTED";

export type ActionFailure = {
  ok: false;
  error: {
    code: ActionErrorCode;
    message: string;
    fieldErrors?: Record<string, string>;
  };
};

export type ActionResult<T> =
  | { ok: true; data: T }
  | ActionFailure;

export const UNEXPECTED_MESSAGE = "Не удалось выполнить действие. Повторите.";

export function actionOk<T>(data: T): ActionResult<T> {
  return { ok: true, data };
}

export function actionFail(
  code: ActionErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
): ActionFailure {
  return {
    ok: false,
    error:
      fieldErrors && Object.keys(fieldErrors).length > 0
        ? { code, message, fieldErrors }
        : { code, message },
  };
}
