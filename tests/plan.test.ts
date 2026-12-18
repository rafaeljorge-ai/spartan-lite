import { expect, test } from "vitest";
import { parsePlan } from "../worker/plan";
test("plan validates explicit exercises and target without identity overrides", () => {
	const plan = {
		waterGoal: 2400,
		exercises: [
			{
				id: "squat",
				name: "Exercício fictício",
				detail: "3 séries · 8 repetições · 10 kg",
			},
			{ id: "row", name: "Remada", detail: "3 séries · 10 repetições" },
			{ id: "press", name: "Supino", detail: "3 séries · 8 repetições" },
		],
	};
	expect(parsePlan(plan)).toEqual(plan);
	expect(parsePlan({ ...plan, waterGoal: -1 })).toBeNull();
	expect(parsePlan({ ...plan, accountId: "other" })).toBeNull();
	expect(parsePlan({ ...plan, exercises: [plan.exercises[0]] })).toBeNull();
	expect(
		parsePlan({
			...plan,
			exercises: plan.exercises.map((x) => ({ ...x, id: "squat" })),
		}),
	).toBeNull();
});
test("text bounds and water bounds reject invalid plans", () => {
	const exercises = ["squat", "row", "press"].map((id) => ({
		id,
		name: "Exemplo",
		detail: "3 séries",
	}));
	for (const waterGoal of [0, 249, 10001, 250.5])
		expect(parsePlan({ waterGoal, exercises })).toBeNull();
	expect(parsePlan({ waterGoal: 250, exercises })).not.toBeNull();
	expect(
		parsePlan({
			waterGoal: 2000,
			exercises: exercises.map((e) => ({ ...e, name: " ".repeat(5) })),
		}),
	).toBeNull();
	expect(
		parsePlan({
			waterGoal: 2000,
			exercises: exercises.map((e) => ({ ...e, detail: "x".repeat(121) })),
		}),
	).toBeNull();
});
