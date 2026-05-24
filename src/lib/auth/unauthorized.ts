type UnauthorizedHandler = () => void | Promise<void>;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let isHandlingUnauthorized = false;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): void {
  unauthorizedHandler = handler;
}

export async function notifyUnauthorized(): Promise<void> {
  if (isHandlingUnauthorized || !unauthorizedHandler) {
    return;
  }

  isHandlingUnauthorized = true;
  try {
    await unauthorizedHandler();
  } finally {
    isHandlingUnauthorized = false;
  }
}
