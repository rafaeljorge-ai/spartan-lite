import { expect, test, vi } from "vitest";
import { dailyRoutes, parseDaily } from "../worker/daily";
test("daily writes use strict fields and calendar dates", () => {
	const row = { day: "2026-12-17", kind: "set", item: "squat-1", value: 1 };
	expect(parseDaily(row)).toEqual(row);
	expect(parseDaily({ ...row, accountId: "other" })).toBeNull();
	expect(parseDaily({ ...row, day: "2026-02-30" })).toBeNull();
	expect(parseDaily({ ...row, kind: "coach" })).toBeNull();
});
test("water entries use distinct ids with bounded amounts", () => {
	const row = {
		day: "2026-12-17",
		kind: "water",
		item: "fixture-entry",
		value: 250,
	};
	expect(parseDaily(row)).toEqual(row);
	expect(parseDaily({ ...row, value: 100000 })).toBeNull();
	expect(parseDaily({ ...row, value: 0 })).not.toBeNull();
});
test("sleep and mark ranges are enforced", () => {
	const row = { day: "2026-12-17", kind: "sleep", item: "night", value: 480 };
	expect(parseDaily(row)).toEqual(row);
	expect(parseDaily({ ...row, value: 1441 })).toBeNull();
	expect(parseDaily({ ...row, kind: "meal", value: 480 })).toBeNull();
});

vi.mock("../worker/auth", () => ({
	sessionAccount: async (c: {
		req: { header: (key: string) => string | undefined };
	}) => c.req.header("X-Fixture-Account") ?? null,
}));
test("routes reject missing identity and forged write origins before DB access", async () => {
	const env = { APP_ORIGIN: "https://spartan.invalid", DB: {} as D1Database };
	expect((await dailyRoutes.request("/", {}, env)).status).toBe(401);
	const denied = await dailyRoutes.request(
		"/",
		{
			method: "POST",
			headers: {
				"X-Fixture-Account": "fixture",
				Origin: "https://other.invalid",
			},
			body: "{}",
		},
		env,
	);
	expect(denied.status).toBe(403);
	expect(denied.headers.get("Cache-Control")).toBe("no-store");
});
test("upserts bind authenticated account and preserve independent record keys", async () => {
	const calls: unknown[][] = [];
	const db = {
		prepare: (sql: string) => ({
			bind: (...values: unknown[]) => {
				calls.push([sql, ...values]);
				return {
					run: async () => ({ success: true, meta: { changes: 1 } }),
					all: async () => ({ results: [] }),
				};
			},
		}),
	} as unknown as D1Database;
	const env = { APP_ORIGIN: "https://spartan.invalid", DB: db };
	for (const [account, kind, item, value] of [
		["a", "set", "squat-1", 1],
		["a", "meal", "cafe", 1],
		["b", "water", "entry", 250],
	] as const) {
		const response = await dailyRoutes.request(
			"/",
			{
				method: "POST",
				headers: { "X-Fixture-Account": account, Origin: env.APP_ORIGIN },
				body: JSON.stringify({ day: "2026-12-17", kind, item, value }),
			},
			env,
		);
		expect(response.status).toBe(200);
	}
	expect(calls.map((call) => call.slice(1))).toEqual([
		["a", "2026-12-17", "set", "squat-1", 1, "a"],
		["a", "2026-12-17", "meal", "cafe", 1, "a"],
		["b", "2026-12-17", "water", "entry", 250, "b"],
	]);
	expect(
		calls.every((call) =>
			String(call[0]).includes("ON CONFLICT(account_id,day,kind,item)"),
		),
	).toBe(true);
	expect(
		(
			await dailyRoutes.request(
				"/",
				{
					method: "DELETE",
					headers: { "X-Fixture-Account": "a", Origin: env.APP_ORIGIN },
					body: "{}",
				},
				env,
			)
		).status,
	).toBe(400);
	await dailyRoutes.request(
		"/export",
		{ headers: { "X-Fixture-Account": "b" } },
		env,
	);
	expect(calls.at(-1)?.slice(1)).toEqual(["b"]);
});
test("writes refuse readiness after the authenticated account was deleted", async () => {
	const sql: string[] = [];
	const db = {
		prepare: (statement: string) => {
			sql.push(statement);
			return { bind: () => ({ run: async () => ({ meta: { changes: 0 } }) }) };
		},
	} as unknown as D1Database;
	const env = { APP_ORIGIN: "https://spartan.invalid", DB: db };
	const headers = { "X-Fixture-Account": "removed", Origin: env.APP_ORIGIN };
	const response = await dailyRoutes.request(
		"/",
		{
			method: "POST",
			headers,
			body: JSON.stringify({
				day: "2026-12-17",
				kind: "set",
				item: "squat-1",
				value: 1,
			}),
		},
		env,
	);
	expect(response.status).toBe(409);
	expect(sql[0]).toContain("EXISTS(SELECT 1 FROM auth_accounts WHERE id = ?)");
	const plan = {
		waterGoal: 2000,
		exercises: ["squat", "row", "press"].map((id) => ({
			id,
			name: "Exemplo",
			detail: "3 séries",
		})),
	};
	const changed = await dailyRoutes.request(
		"/plan",
		{ method: "PUT", headers, body: JSON.stringify({ version: 0, plan }) },
		env,
	);
	expect(changed.status).toBe(409);
	expect(sql[1]).toContain("EXISTS(SELECT 1 FROM auth_accounts WHERE id = ?)");
});
