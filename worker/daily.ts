import { Hono } from "hono";
import { parsePlan } from "./plan";
import { sessionAccount } from "./auth";

type Daily = {
	day: string;
	kind: "set" | "meal" | "water" | "sleep";
	item: string;
	value: number;
};
export function parseDaily(input: unknown): Daily | null {
	if (!input || typeof input !== "object" || Array.isArray(input)) return null;
	const v = input as Record<string, unknown>;
	if (Object.keys(v).sort().join(",") !== "day,item,kind,value") return null;
	if (typeof v.day !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v.day))
		return null;
	const date = new Date(`${v.day}T00:00:00Z`);
	if (
		!Number.isFinite(date.getTime()) ||
		date.toISOString().slice(0, 10) !== v.day
	)
		return null;
	if (
		typeof v.item !== "string" ||
		!/^[a-zA-Z0-9_-]{1,80}$/.test(v.item) ||
		!Number.isInteger(v.value)
	)
		return null;
	if (
		typeof v.kind !== "string" ||
		!["set", "meal", "water", "sleep"].includes(v.kind)
	)
		return null;
	const value = v.value as number;
	if (
		value < 0 ||
		value > (v.kind === "water" ? 2000 : v.kind === "sleep" ? 1440 : 1)
	)
		return null;
	if (
		v.kind === "set" &&
		!/^(p[1-9][0-9]{0,2}_)?(squat|row|press)-[123]$/.test(v.item)
	)
		return null;
	if (
		v.kind === "meal" &&
		!["cafe", "almoco", "lanche", "jantar"].includes(v.item)
	)
		return null;
	if (v.kind === "sleep" && v.item !== "night") return null;
	return v as Daily;
}
async function readBody(request: Request): Promise<string | null> {
	if (!request.body) return "";
	const reader = request.body.getReader();
	const decoder = new TextDecoder();
	let text = "";
	let size = 0;
	try {
		while (true) {
			const chunk = await reader.read();
			if (chunk.done) break;
			size += chunk.value.byteLength;
			if (size > 4096) return null;
			text += decoder.decode(chunk.value, { stream: true });
		}
		return text + decoder.decode();
	} finally {
		await reader.cancel();
	}
}
export const dailyRoutes = new Hono<{
	Bindings: { DB: D1Database; APP_ORIGIN: string };
	Variables: { account: string };
}>();
dailyRoutes.onError((err, c) => {
	if (err.message.includes("daily_limit"))
		return c.json({ error: "daily_limit" }, 429);
	return c.json({ error: "unavailable" }, 503);
});
dailyRoutes.use("*", async (c, next) => {
	c.header("Cache-Control", "no-store");
	const account = await sessionAccount(c);
	if (!account) return c.json({ error: "unauthorized" }, 401);
	c.set("account", account);
	if (
		c.req.method !== "GET" &&
		(!c.env.APP_ORIGIN || c.req.header("Origin") !== c.env.APP_ORIGIN)
	)
		return c.json({ error: "origin" }, 403);
	await next();
});
dailyRoutes.get("/", async (c) => {
	const rows = await c.env.DB.prepare(
		"SELECT day, kind, item, value FROM daily_records WHERE account_id = ? ORDER BY day DESC, kind, rowid",
	)
		.bind(c.get("account"))
		.all();
	const plans = await c.env.DB.prepare(
		"SELECT version,payload FROM routine_plans WHERE account_id = ? ORDER BY version DESC",
	)
		.bind(c.get("account"))
		.all<{ version: number; payload: string }>();
	const versions = plans.results.map((p) => ({
		version: p.version,
		...JSON.parse(p.payload),
	}));
	return c.json({
		records: rows.results,
		plan: versions[0] ?? null,
		plans: versions,
	});
});
dailyRoutes.get("/export", async (c) => {
	const rows = await c.env.DB.prepare(
		"SELECT day, kind, item, value FROM daily_records WHERE account_id = ? ORDER BY day, kind, item",
	)
		.bind(c.get("account"))
		.all();
	c.header(
		"Content-Disposition",
		'attachment; filename="spartan-records.json"',
	);
	const plans = await c.env.DB.prepare(
		"SELECT version,payload,created_at FROM routine_plans WHERE account_id = ? ORDER BY version",
	)
		.bind(c.get("account"))
		.all();
	return c.json({ version: 2, records: rows.results, plans: plans.results });
});
dailyRoutes.put("/plan", async (c) => {
	const text = await readBody(c.req.raw);
	if (text === null) return c.json({ error: "size" }, 413);
	let body: Record<string, unknown>;
	try {
		body = JSON.parse(text!);
	} catch {
		return c.json({ error: "invalid" }, 400);
	}
	if (
		!body ||
		typeof body !== "object" ||
		Object.keys(body).sort().join(",") !== "plan,version" ||
		!Number.isInteger(body.version) ||
		Number(body.version) < 0
	)
		return c.json({ error: "invalid" }, 400);
	if (Number(body.version) >= 250) return c.json({ error: "plan_limit" }, 429);
	const plan = parsePlan(body.plan);
	if (!plan) return c.json({ error: "invalid" }, 400);
	const result = await c.env.DB.prepare(
		"INSERT INTO routine_plans(account_id,version,payload,created_at) SELECT ?,?,?,? WHERE COALESCE((SELECT MAX(version) FROM routine_plans WHERE account_id = ?),0) = ? AND EXISTS(SELECT 1 FROM auth_accounts WHERE id = ?) ON CONFLICT(account_id,version) DO NOTHING",
	)
		.bind(
			c.get("account"),
			Number(body.version) + 1,
			JSON.stringify(plan),
			Date.now(),
			c.get("account"),
			body.version,
			c.get("account"),
		)
		.run();
	if (result.meta.changes < 1) return c.json({ error: "conflict" }, 409);
	return c.json({ saved: true });
});
dailyRoutes.post("/", async (c) => {
	if (Number(c.req.header("Content-Length")) > 1024)
		return c.json({ error: "size" }, 413);
	const body = await readBody(c.req.raw);
	if (body === null) return c.json({ error: "size" }, 413);
	let value: Daily | null = null;
	try {
		value = parseDaily(JSON.parse(body));
	} catch {
		/* Invalid JSON is rejected. */
	}
	if (!value) return c.json({ error: "invalid" }, 400);
	const written = await c.env.DB.prepare(
		"INSERT INTO daily_records (account_id,day,kind,item,value) SELECT ?,?,?,?,? WHERE EXISTS(SELECT 1 FROM auth_accounts WHERE id = ?) ON CONFLICT(account_id,day,kind,item) DO UPDATE SET value = excluded.value",
	)
		.bind(
			c.get("account"),
			value.day,
			value.kind,
			value.item,
			value.value,
			c.get("account"),
		)
		.run();
	if (written.meta.changes < 1) return c.json({ error: "account" }, 409);
	return c.json({ saved: true });
});
dailyRoutes.delete("/", async (c) => {
	const text = await readBody(c.req.raw);
	if (text === null) return c.json({ error: "size" }, 413);
	let body: { confirmation?: unknown } | null = null;
	try {
		body = JSON.parse(text);
	} catch {
		/* Rejected below. */
	}
	if (
		!body ||
		Object.keys(body).join(",") !== "confirmation" ||
		body.confirmation !== "EXCLUIR"
	)
		return c.json({ error: "confirmation" }, 400);
	await c.env.DB.batch([
		c.env.DB.prepare("DELETE FROM daily_records WHERE account_id = ?").bind(
			c.get("account"),
		),
		c.env.DB.prepare("DELETE FROM routine_plans WHERE account_id = ?").bind(
			c.get("account"),
		),
	]);
	return c.json({ deleted: true });
});
