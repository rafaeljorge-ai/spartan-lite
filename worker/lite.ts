import { authRoutes } from "./auth";
import { dailyRoutes } from "./daily";
import { Hono } from "hono";
import { version } from "../package.json";

const app = new Hono<{
	Bindings: { DB: D1Database; APP_ORIGIN: string; RUN_ID: string };
}>();
app.use("*", async (c, next) => {
	c.header("Cache-Control", "private, no-store");
	if (
		c.env.APP_ORIGIN !== "http://localhost:8789" ||
		new URL(c.req.url).origin !== c.env.APP_ORIGIN
	) {
		return c.body(null, 403);
	}
	await next();
});
app.get("/api/probe", (c) => c.text(c.env.RUN_ID));
app.get("/api/health", (c) =>
	c.json({ ok: true, version, build: "lite-local" }),
);
app.route("/api/auth", authRoutes);
app.route("/api/daily", dailyRoutes);
export default app;
