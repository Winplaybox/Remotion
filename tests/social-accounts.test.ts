import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import { unseal, workerSig } from "../scripts/publish/social-accounts";

it("workers open tokens sealed by the bot server, with the same signature scheme", () => {
  const out = execFileSync("node", ["--input-type=module", "-e",
    `import { seal, tokenKey, workerSig } from "./apps/telegram-bot/social-connect.mjs"; console.log(JSON.stringify({ s: seal("tok-123", tokenKey("sk")), w: workerSig("sk", "chakra-puzzle", 5) }));`]).toString();
  const { s, w } = JSON.parse(out);
  expect(unseal(s, crypto.createHash("sha256").update("social-tokens:sk").digest())).toBe("tok-123");
  expect(workerSig("sk", "chakra-puzzle", 5)).toBe(w);
});

describe("metaCreds", () => {
  const seal = (s: string) => {
    const k = crypto.createHash("sha256").update("social-tokens:sk").digest(), iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", k, iv), ct = Buffer.concat([c.update(s, "utf8"), c.final()]);
    return `v1:${Buffer.concat([iv, c.getAuthTag(), ct]).toString("base64")}`;
  };
  const env = { ...process.env };
  const realFetch = global.fetch;
  let graphOk: Record<string, boolean>;
  let linkedAccount: string | undefined;
  let linkedStatus: number;
  let linkedNetworkError: boolean;
  let linkedCalls: string[];
  beforeEach(() => {
    Object.assign(process.env, { SUPABASE_URL: "https://sb.test", SUPABASE_SERVICE_ROLE_KEY: "sk", T_PAGE_ID: "p-secret", T_IG_USER_ID: "ig-secret", T_PAGE_TOKEN: "secret-tok" });
    graphOk = { "secret-tok": false, "dash-tok": true };
    linkedAccount = "ig-secret";
    linkedStatus = 200;
    linkedNetworkError = false;
    linkedCalls = [];
    global.fetch = (async (url: string) => {
      if (url.includes("/rpc/videobot_social_get")) return new Response(JSON.stringify({ page_id: "p-dash", ig_user_id: "ig-dash", board_id: "", token_enc: seal("dash-tok"), refresh_enc: "", expires_at: null }));
      const request = new URL(url);
      const tok = request.searchParams.get("access_token")!;
      if (request.pathname.endsWith("/me")) {
        return graphOk[tok] ? new Response(JSON.stringify({ id: "1" })) : new Response(JSON.stringify({ error: { code: 190, message: "Session has expired" } }), { status: 400 });
      }
      if (request.searchParams.get("fields") === "instagram_business_account") {
        linkedCalls.push(url);
        if (linkedNetworkError) throw new Error("network unavailable");
        if (linkedStatus !== 200) return new Response(JSON.stringify({ error: { message: "Graph unavailable" } }), { status: linkedStatus });
        return new Response(JSON.stringify(linkedAccount ? { instagram_business_account: { id: linkedAccount } } : { id: request.pathname.slice(1) }));
      }
      return new Response(JSON.stringify({ id: "1" }));
    }) as typeof fetch;
  });
  afterEach(() => { process.env = { ...env }; global.fetch = realFetch; jest.restoreAllMocks(); });

  it("uses a working secret token", async () => {
    graphOk["secret-tok"] = true;
    const { metaCreds } = await import("../scripts/publish/social-accounts");
    expect(await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" })).toMatchObject({ pageToken: "secret-tok", source: "secrets" });
  });

  it("falls back to the dashboard connection when the secret token has expired", async () => {
    linkedAccount = "ig-dash-linked";
    const { metaCreds } = await import("../scripts/publish/social-accounts");
    expect(await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" })).toMatchObject({ pageToken: "dash-tok", pageId: "p-dash", igUserId: "ig-dash-linked", source: "dashboard" });
  });

  it("reports no account when every token is dead, instead of failing after the wait", async () => {
    graphOk["dash-tok"] = false;
    const { metaCreds } = await import("../scripts/publish/social-accounts");
    const m = await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" });
    expect(m.pageToken).toBeUndefined();
    expect(m.source).toMatch(/expired/);
  });

  it("uses the linked Instagram account when the configured secret ID is stale", async () => {
    graphOk["secret-tok"] = true;
    linkedAccount = "ig-linked";
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const { metaCreds } = await import("../scripts/publish/social-accounts");

    const m = await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" });

    expect(m.igUserId).toBe("ig-linked");
    expect(warn).toHaveBeenCalledWith("[social] configured Instagram account isn't the one linked to the Facebook page — using the linked account");
  });

  it("leaves Instagram unavailable when the page has no linked account", async () => {
    graphOk["secret-tok"] = true;
    linkedAccount = undefined;
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const { metaCreds } = await import("../scripts/publish/social-accounts");

    const m = await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" });

    expect(m.igUserId).toBeUndefined();
    expect(warn).toHaveBeenCalledWith("[social] no Instagram account is linked to the Facebook page");
  });

  it("keeps the configured Instagram ID when Graph returns an error", async () => {
    graphOk["secret-tok"] = true;
    linkedStatus = 500;
    const { metaCreds } = await import("../scripts/publish/social-accounts");

    expect((await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" })).igUserId).toBe("ig-secret");
  });

  it("keeps the configured Instagram ID when the linked-account lookup has a network error", async () => {
    graphOk["secret-tok"] = true;
    linkedNetworkError = true;
    const { metaCreds } = await import("../scripts/publish/social-accounts");

    expect((await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" })).igUserId).toBe("ig-secret");
  });

  it("does not look up a linked account when the secret has no page ID", async () => {
    graphOk["secret-tok"] = true;
    delete process.env.T_PAGE_ID;
    const { metaCreds } = await import("../scripts/publish/social-accounts");

    const m = await metaCreds("chakra-puzzle", { metaSecretPrefix: "T" });

    expect(m).toMatchObject({ pageToken: "secret-tok", igUserId: "ig-secret", source: "secrets" });
    expect(linkedCalls).toHaveLength(0);
  });
});
