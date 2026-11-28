import { afterEach, describe, expect, it, vi } from "vitest";
import { retryGitHub } from "@/lib/github-retry";

describe("GitHub activity retries", () => {
  afterEach(() => vi.useRealTimers());

  it("retries temporary server errors and returns the successful result", async () => {
    vi.useFakeTimers();
    const request = vi.fn().mockRejectedValueOnce(Object.assign(new Error("Server Error"), { status: 500 })).mockResolvedValue("ok");
    const result = retryGitHub("workflow runs", request);
    await vi.runAllTimersAsync();
    expect(await result).toBe("ok");
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("reports a persistent server error after bounded retries", async () => {
    vi.useFakeTimers();
    const request = vi.fn().mockRejectedValue(Object.assign(new Error("Server Error"), { status: 503 }));
    const result = retryGitHub("deployments", request);
    const assertion = expect(result).rejects.toThrow("deployments (HTTP 503): Server Error");
    await vi.runAllTimersAsync();
    await assertion;
    expect(request).toHaveBeenCalledTimes(4);
  });

  it("does not retry client errors", async () => {
    const request = vi.fn().mockRejectedValue(Object.assign(new Error("Bad credentials"), { status: 401 }));
    await expect(retryGitHub("issues", request)).rejects.toThrow("issues (HTTP 401): Bad credentials");
    expect(request).toHaveBeenCalledTimes(1);
  });
});
