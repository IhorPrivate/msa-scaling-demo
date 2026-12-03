/**
 * Runs `task(0…total-1)` with at most `concurrency` calls in flight.
 * `shouldStop` is checked before each new call; calls already started are awaited.
 * Tasks handle their own errors.
 */
export async function runPool(
  total: number,
  concurrency: number,
  task: (index: number) => Promise<void>,
  shouldStop: () => boolean = () => false,
): Promise<void> {
  let next = 0;
  const worker = async (): Promise<void> => {
    while (next < total && !shouldStop()) {
      const index = next;
      next += 1;
      await task(index);
    }
  };
  const workers = Math.max(1, Math.min(concurrency, total));
  await Promise.all(Array.from({ length: workers }, worker));
}
