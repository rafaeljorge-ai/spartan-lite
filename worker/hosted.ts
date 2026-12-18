import { Hono } from "hono";
import { version } from "../package.json";
import { authRoutes } from "./auth";
import { dailyRoutes } from "./daily";

const origin = "https://spartan.mavik-ai-solutions.workers.dev";
const app = new Hono<{
	Bindings: { DB: D1Database; APP_ORIGIN: string; BUILD_ID: string };
}>();
app.use("*", async (c, next) => {
	c.header("Cache-Control", "private, no-store");
	if (c.env.APP_ORIGIN !== origin || new URL(c.req.url).origin !== origin)
		return c.body(null, 403);
	await next();
});
app.get("/api/health", async (c) => {
	try {
		const schema = await c.env.DB.prepare(
			"SELECT version FROM hosted_schema WHERE version = 8 AND EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'auth_sessions') AND EXISTS (SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'daily_records') AND EXISTS (SELECT 1 FROM sqlite_master WHERE name = 'routine_plans') AND EXISTS (SELECT 1 FROM sqlite_master WHERE name = 'account_consent')",
		).first<{ version: number }>();
		if (schema?.version !== 8 || !/^[a-zA-Z0-9._-]{1,64}$/.test(c.env.BUILD_ID))
			throw new Error("Not ready");
		return c.json({ ok: true, version, build: c.env.BUILD_ID });
	} catch {
		return c.json({ ok: false }, 503);
	}
});
app.route("/api/auth", authRoutes);
app.route("/api/daily", dailyRoutes);
app.onError((_, c) => c.json({ error: "Request unavailable" }, 503));
export default app;
