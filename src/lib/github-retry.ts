/** Retry temporary GitHub server errors; keep permanent errors visible to the sync. */
export async function retryGitHub<T>(operation: string, request: () => Promise<T>): Promise<T> {
  const delays = [1000, 2000, 4000];
  for (let attempt = 0; ; attempt++) {
    try {
      return await request();
    } catch (error) {
      const status = (error as { status?: unknown } | null)?.status;
      if (typeof status === "number" && status >= 500 && status < 600 && attempt < delays.length) {
        await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
        continue;
      }
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`${operation}${typeof status === "number" ? ` (HTTP ${status})` : ""}: ${message}`, { cause: error });
    }
  }
}
