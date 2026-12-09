import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../cap", () => ({
  default: vi.fn(),
}));

import getCap from "../cap";
import { POST } from "./route";

const FAILURE = {
  success: false,
  error: "Failed to create challenge",
};

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

const setup = async () => {
  const challenge = { token: "challenge-token", expires: 100 };
  const createChallenge = vi.fn().mockResolvedValue(challenge);

  vi.mocked(getCap).mockResolvedValue({ createChallenge } as any);

  return { challenge, createChallenge };
};

describe("POST /api/cap/challenge", () => {
  it("returns the Cap.js challenge payload", async () => {
    const { challenge, createChallenge } = await setup();

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(challenge);
    expect(createChallenge).toHaveBeenCalledOnce();
  });

  it("returns 500 when Cap.js fails to initialize", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(getCap).mockResolvedValue(undefined as any);

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual(FAILURE);
    expect(console.error).toHaveBeenCalled();
  });

  it("returns 500 without leaking internals when createChallenge throws", async () => {
    const { createChallenge } = await setup();
    vi.spyOn(console, "error").mockImplementation(() => {});
    createChallenge.mockRejectedValue(new Error("secret sqlite failure"));

    const response = await POST();
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual(FAILURE);
  });
});
