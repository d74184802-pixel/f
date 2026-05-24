/**
 * Prevents duplicate in-flight async actions (double submit / spam clicks).
 */
export function createActionLock() {
  let locked = false;

  return {
    isLocked: (): boolean => locked,
    run: async <T>(action: () => Promise<T>): Promise<T | undefined> => {
      if (locked) {
        return undefined;
      }

      locked = true;
      try {
        return await action();
      } finally {
        locked = false;
      }
    },
  };
}
