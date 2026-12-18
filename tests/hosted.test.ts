import { expect, test } from "vitest";
import app from "../worker/hosted";

const origin = "https://spartan.mavik-ai-solutions.workers.dev";
function environment(ready = true) {
	return {
		APP_ORIGIN: origin,
		BUILD_ID: "test123",
		DB: {
			prepare: () => ({
				first: async () => {
					if (!ready) throw new Error("schema missing");
					return { version: 8 };
				},
			}),
		} as unknown as D1Database,
	};
}
test("hosted refuses mismatched deployment origin and preview hostname", async () => {
	expect(
		(
			await app.request(
				`${origin}/api/health`,
				{},
				{ ...environment(), APP_ORIGIN: "https://evil.example" },
			)
		).status,
	).toBe(403);
	expect(
		(await app.request("https://preview.example/api/health", {}, environment()))
			.status,
	).toBe(403);
});
test("readiness requires usable schema and build identity", async () => {
	expect(
		(await app.request(`${origin}/api/health`, {}, environment(false))).status,
	).toBe(503);
	expect(
		(
			await app.request(
				`${origin}/api/health`,
				{},
				{ ...environment(), BUILD_ID: "" },
			)
		).status,
	).toBe(503);
	const response = await app.request(`${origin}/api/health`, {}, environment());
	expect(response.status).toBe(200);
	expect(response.headers.get("cache-control")).toContain("no-store");
	expect(await response.json()).toMatchObject({ ok: true, build: "test123" });
});
test("hosted has no probe or anonymous data", async () => {
	expect(
		(await app.request(`${origin}/api/probe`, {}, environment())).status,
	).toBe(404);
	expect(
		(await app.request(`${origin}/api/daily`, {}, environment())).status,
	).toBe(401);
});
test("malformed session remains anonymous", async () => {
	const response = await app.request(
		`${origin}/api/auth/session`,
		{ headers: { cookie: "__Host-spartan-session=invalid" } },
		environment(),
	);
	expect(await response.json()).toEqual({ authenticated: false });
});
test("account erasure requires explicit confirmation and the owner's active session", async () => {
	for (const [body, status] of [
		[{}, 400],
		[{ confirm: "DELETE" }, 401],
	] as const) {
		const response = await app.request(
			origin + "/api/auth/account",
			{
				method: "DELETE",
				headers: { origin, "content-type": "application/json" },
				body: JSON.stringify(body),
			},
			{
				...environment(),
				DB: {
					prepare: () => ({
						bind: () => ({
							run: async () => ({}),
							first: async () => ({ count: 1 }),
						}),
					}),
				} as unknown as D1Database,
			},
		);
		expect(response.status).toBe(status);
	}
});
