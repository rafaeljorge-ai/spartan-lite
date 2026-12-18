export type Plan = {
	waterGoal: number;
	exercises: { id: string; name: string; detail: string }[];
};
export function parsePlan(input: unknown): Plan | null {
	if (!input || typeof input !== "object" || Array.isArray(input)) return null;
	const p = input as Record<string, unknown>;
	if (
		Object.keys(p).sort().join(",") !== "exercises,waterGoal" ||
		!Number.isInteger(p.waterGoal) ||
		Number(p.waterGoal) < 250 ||
		Number(p.waterGoal) > 10000 ||
		!Array.isArray(p.exercises) ||
		p.exercises.length !== 3
	)
		return null;
	const ids = ["squat", "row", "press"];
	for (const [i, e] of p.exercises.entries()) {
		if (
			!e ||
			typeof e !== "object" ||
			Array.isArray(e) ||
			Object.keys(e).sort().join(",") !== "detail,id,name" ||
			e.id !== ids[i] ||
			typeof e.name !== "string" ||
			!e.name.trim() ||
			e.name.length > 80 ||
			typeof e.detail !== "string" ||
			!e.detail.trim() ||
			e.detail.length > 120
		)
			return null;
	}
	return p as Plan;
}
