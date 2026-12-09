import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("../cap", () => ({
  default: vi.fn(),
}));

import getCap from "../cap";
import { POST } from "./route";

const TOKEN = "challenge-token";
const SOLUTIONS = [9, 8, 7];
const MISSING_FIELDS = {
  success: false,
  error: "Missing token or solutions",
};
const FAILURE = {
  success: false,
  error: "Failed to redeem challenge",
};

function createRequest(body: unknown) {
  return {
    json: async () => body,
  } as Request;
}

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

const setup = async () => {
  const result = { success: true, token: "redeem-token" };
  const redeemChallenge = vi.fn().mockResolvedValue(result);

  vi.mocked(getCap).mockResolvedValue({ redeemChallenge } as any);

  return { result, redeemChallenge };
};

describe("POST /api/cap/redeem", () => {
  it("returns 400 when token is missing", async () => {
    const { redeemChallenge } = await setup();

    const response = await POST(createRequest({ solutions: SOLUTIONS }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual(MISSING_FIELDS);
    expect(redeemChallenge).not.toHaveBeenCalled();
    expect(vi.mocked(getCap)).not.toHaveBeenCalled();
  });

  it("returns 400 when solutions are missing", async () => {
    const { redeemChallenge } = await setup();

    const response = await POST(createRequest({ token: TOKEN }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual(MISSING_FIELDS);
    expect(redeemChallenge).not.toHaveBeenCalled();
    expect(vi.mocked(getCap)).not.toHaveBeenCalled();
  });

  it("returns 400 when the body is empty", async () => {
    const { redeemChallenge } = await setup();

    const response = await POST(createRequest({}));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual(MISSING_FIELDS);
    expect(redeemChallenge).not.toHaveBeenCalled();
  });

  it("returns 400 when token or solutions are null", async () => {
    const { redeemChallenge } = await setup();

    const response = await POST(
      createRequest({ token: null, solutions: null }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body).toEqual(MISSING_FIELDS);
    expect(redeemChallenge).not.toHaveBeenCalled();
  });

  it("calls redeemChallenge when solutions is an empty array", async () => {
    const { result, redeemChallenge } = await setup();

    const response = await POST(createRequest({ token: TOKEN, solutions: [] }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(result);
    expect(redeemChallenge).toHaveBeenCalledWith({
      token: TOKEN,
      solutions: [],
    });
  });

  it("returns 500 when the request body is invalid JSON", async () => {
    const { redeemChallenge } = await setup();
    const request = {
      json: async () => {
        throw new SyntaxError("Unexpected token");
      },
    } as Request;

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual(FAILURE);
    expect(redeemChallenge).not.toHaveBeenCalled();
  });

  it("returns 500 when Cap.js fails to initialize", async () => {
    const { redeemChallenge } = await setup();
    vi.mocked(getCap).mockResolvedValue(undefined as any);

    const response = await POST(
      createRequest({ token: TOKEN, solutions: SOLUTIONS }),
    );
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual(FAILURE);
    expect(redeemChallenge).not.toHaveBeenCalled();
  });

  it("returns 500 without leaking internals when redeemChallenge throws", async () => {
    const { redeemChallenge } = await setup();
    redeemChallenge.mockRejectedValue(new Error("secret sqlite failure"));

    const response = await POST(
      createRequest({ token: TOKEN, solutions: SOLUTIONS }),
    );
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body).toEqual(FAILURE);
  });

  it("returns the Cap.js redeem payload on success", async () => {
    const { result, redeemChallenge } = await setup();

    const response = await POST(
      createRequest({ token: TOKEN, solutions: SOLUTIONS }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(result);
    expect(redeemChallenge).toHaveBeenCalledWith({
      token: TOKEN,
      solutions: SOLUTIONS,
    });
  });

  it("returns 200 when Cap.js rejects the solutions", async () => {
    const { redeemChallenge } = await setup();
    const rejected = { success: false, message: "Invalid solutions" };
    redeemChallenge.mockResolvedValue(rejected);

    const response = await POST(
      createRequest({ token: TOKEN, solutions: SOLUTIONS }),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body).toEqual(rejected);
  });
});
