import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  getAzureToken: vi.fn().mockResolvedValue("token"),
  getOboToken: vi.fn().mockResolvedValue("obo"),
}));

const info = vi.fn();
vi.mock("@/app/api/logger", () => ({ logger: { info, error: vi.fn() } }));

const { GET } = await import("./route");
const { GET: GET_BEHANDLING } =
  await import("./behandling/[behandlingId]/route");

const TEST_IDENT = "11111111111";
const TEST_MELDING = "melding-med-personopplysninger";

describe("GET /api/aktivitetslogg", () => {
  beforeEach(() => {
    delete process.env.IS_LOCALHOST;
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          Response.json([{ melding: TEST_MELDING }], { status: 200 }),
        ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    info.mockClear();
  });

  it("logger verken ident eller svarinnhold", async () => {
    await GET(
      new Request(`http://localhost/api/aktivitetslogg?ident=${TEST_IDENT}`),
    );

    const logged = JSON.stringify(info.mock.calls);
    expect(logged).not.toContain(TEST_IDENT);
    expect(logged).not.toContain(TEST_MELDING);
  });
});

describe("GET /api/aktivitetslogg/behandling/[behandlingId]", () => {
  it("avviser behandlingId som ikke er UUID", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const res = await GET_BEHANDLING(new Request("http://localhost/x"), {
      params: Promise.resolve({ behandlingId: "../../admin" }),
    });

    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
