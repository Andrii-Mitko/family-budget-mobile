import { beforeEach, describe, expect, it, vi } from "vitest";
import { homeSchema } from "@/lib/api-schema";

const { fetchMock } = vi.hoisted(() => ({
  fetchMock: vi.fn<(url: string, init: RequestInit) => Promise<Response>>(),
}));

vi.stubGlobal("fetch", fetchMock);
vi.mock("@/lib/auth-client", () => ({
  authClient: { getCookie: async () => "session=1" },
}));
vi.mock("@/lib/config", () => ({
  API_URL: "https://test.local",
  REQUEST_TIMEOUT_MS: 1000,
}));
vi.mock("@/i18n", () => ({ getLanguage: () => "uk" }));

const { apiGet, ApiRequestError, ApiResponseError, apiSend, jsonRequest } =
  await import("@/lib/api");

const home = {
  overview: {
    remaining: 15_858,
    daysLeft: 4,
    spent: 9_142,
    spentToday: 0,
    dailyNorm: 3_964,
    leftToday: 3_964,
    tomorrowNorm: null,
    dailyLimit: 3_964,
    startDate: "2026-12-01",
    endDate: "2026-12-31",
  },
  pendingCount: 0,
};

const reply = (body: unknown, status = 200): void => {
  fetchMock.mockResolvedValueOnce(Response.json(body, { status }));
};

const failure = (promise: Promise<unknown>): Promise<unknown> =>
  promise.then(
    () => null,
    (error: unknown) => error,
  );

beforeEach(() => {
  fetchMock.mockReset();
});

describe("apiGet", () => {
  it("повертає дані, форма яких збігається зі схемою", async () => {
    reply(home);

    expect(await apiGet("/home", homeSchema)).toEqual(home);
  });

  it("не зважає на нові поля, яких ця версія ще не знає", async () => {
    reply({ ...home, newField: true });

    expect(await apiGet("/home", homeSchema)).toEqual(home);
  });

  it("називає поле, якого бракує, але не показує сум і параметрів", async () => {
    const { dailyLimit: _dailyLimit, ...overview } = home.overview;
    reply({ ...home, overview });

    const error = await failure(apiGet("/home?m=2026-12", homeSchema));

    expect(error).toBeInstanceOf(ApiResponseError);
    expect(String(error)).toContain("/home не збігається");
    expect(String(error)).toContain("overview.dailyLimit");
    expect(String(error)).not.toMatch(/15858|9142|2026-12/);
  });

  it("передає код помилки від сервера", async () => {
    reply({ code: "pending" }, 403);

    expect(await failure(apiGet("/home", homeSchema))).toMatchObject({
      status: 403,
      code: "pending",
    });
  });
});

describe("apiSend", () => {
  const send = () => apiSend("/expenses", jsonRequest("POST", { amount: 100 }));

  it("успішний статус — збережено, хоч би що було у відповіді", async () => {
    reply({ somethingNew: 1 }, 201);

    expect(await failure(send())).toBeNull();
  });

  it("чужа сторінка зі статусом 200 — не збережено", async () => {
    fetchMock.mockResolvedValueOnce(
      new Response("<html></html>", {
        headers: { "content-type": "text/html" },
      }),
    );

    expect(await failure(send())).toBeInstanceOf(ApiRequestError);
  });

  it("передає помилки полів", async () => {
    reply({ code: "validation", fieldErrors: { amount: ["Невірно"] } }, 400);

    expect(await failure(send())).toMatchObject({
      code: "validation",
      fieldErrors: { amount: ["Невірно"] },
    });
  });
});
