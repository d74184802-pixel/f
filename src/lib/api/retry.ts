import { isAxiosError } from "axios";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** True when the request failed before receiving an HTTP response (often transient). */
export function isTransientNetworkError(error: unknown): boolean {
  if (!isAxiosError(error)) {
    return false;
  }

  if (error.response) {
    return false;
  }

  if (error.code === "ERR_CANCELED") {
    return false;
  }

  return true;
}

export async function withTransientRetry<T>(
  fn: () => Promise<T>,
  options?: { attempts?: number; baseDelayMs?: number },
): Promise<T> {
  const attempts = options?.attempts ?? 3;
  const baseDelayMs = options?.baseDelayMs ?? 700;
  let lastError: unknown;

  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const canRetry = isTransientNetworkError(error) && attempt < attempts - 1;
      if (!canRetry) {
        throw error;
      }
      await sleep(baseDelayMs * (attempt + 1));
    }
  }

  throw lastError;
}
