// Lives outside api/ because Vercel deploys every file in api/ as a function.
import { beforeEach, describe, expect, it, vi } from "vitest";

const send = vi.hoisted(() => vi.fn());
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

import handler from "../../api/contact";

const VALID = {
  name: "Jane Doe",
  email: "jane@example.com",
  subject: "Let's talk",
  message: "This is a valid message body.",
};

type Request = Parameters<typeof handler>[0];
type Response = Parameters<typeof handler>[1];

let ipCounter = 0;

async function post(body: unknown, headers: Record<string, string> = {}) {
  const result = { status: 0, headers: {} as Record<string, string> };
  const res = {
    setHeader: (key: string, value: string) => (result.headers[key] = value),
    status(code: number) {
      result.status = code;
      return this;
    },
    json() {
      return this;
    },
  };
  const req = {
    method: "POST",
    headers: { "x-forwarded-for": `10.0.0.${++ipCounter}`, ...headers },
    body,
  };
  await handler(req as unknown as Request, res as unknown as Response);
  return result;
}

beforeEach(() => {
  send.mockReset().mockResolvedValue({ error: null });
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("CONTACT_EMAIL", "owner@example.com");
});

describe("contact handler", () => {
  it("escapes every visitor field in the HTML mail", async () => {
    const tag = '<a href="https://evil.example">x</a>';
    const { status } = await post(
      { name: tag, email: '"<b>@x.co', subject: tag, message: `hello ${tag}` },
      { "cf-connecting-ip": "<i>1.2.3.4</i>" },
    );
    expect(status).toBe(200);
    const { html } = send.mock.calls[0][0];
    expect(html).not.toContain('evil.example">');
    expect(html).not.toContain("<b>@x.co");
    expect(html).not.toContain("<i>1.2.3.4");
    expect(html).toContain("&lt;a href=&quot;https://evil.example&quot;&gt;x&lt;/a&gt;");
  });

  it("keeps line breaks out of the subject", async () => {
    await post({ ...VALID, subject: "Hi\r\nBcc: someone@example.com" });
    expect(send.mock.calls[0][0].subject).toBe(
      "Portfolio Contact — Hi Bcc: someone@example.com",
    );
  });

  it("drops messages that fill the honeypot", async () => {
    const { status } = await post({ ...VALID, _honey: "bot" });
    expect(status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });

  it("limits repeat senders and ignores a forged Cloudflare header", async () => {
    const statuses = [];
    for (let i = 0; i < 4; i++) {
      const headers = { "x-forwarded-for": "9.9.9.9", "cf-connecting-ip": `1.1.1.${i}` };
      statuses.push((await post(VALID, headers)).status);
    }
    expect(statuses).toEqual([200, 200, 200, 429]);
  });

  it("does not open the endpoint to other sites", async () => {
    const { headers } = await post(VALID);
    expect(headers["Access-Control-Allow-Origin"]).toBeUndefined();
  });
});
