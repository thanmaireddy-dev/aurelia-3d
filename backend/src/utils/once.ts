/**
 * Runs a task once per id. Concurrent or repeated calls share the first result.
 * A failed task is forgotten, so the visitor can try again with the same id.
 */
export function createOnce(maxEntries = 1000) {
  const tasks = new Map<string, Promise<void>>();

  return (id: string, run: () => Promise<void>): Promise<void> => {
    const existing = tasks.get(id);
    if (existing) return existing;

    const task = run().catch((error: unknown) => {
      tasks.delete(id);
      throw error;
    });
    tasks.set(id, task);
    if (tasks.size > maxEntries) {
      const oldest = tasks.keys().next().value;
      if (oldest !== undefined) tasks.delete(oldest);
    }
    return task;
  };
}
