import { type CSSProperties, useState } from "react";
import {
	ArrowUpRight,
	Check,
	CircleCheck,
	Coffee,
	Droplets,
	Dumbbell,
	Moon,
	Sparkles,
	Sun,
	Undo2,
	Utensils,
} from "lucide-react";
import "./routine.css";
import PlanEditor from "./PlanEditor";
import { useDaily } from "./useDaily";

const exampleExercises = [
	{
		id: "squat",
		name: "Agachamento livre",
		detail: "3 séries · 10 repetições · 20 kg",
	},
	{
		id: "row",
		name: "Remada com halteres",
		detail: "3 séries · 12 repetições · 8 kg",
	},
	{
		id: "press",
		name: "Supino com halteres",
		detail: "3 séries · 10 repetições · 8 kg",
	},
];
const meals = [
	{ id: "cafe", label: "Café", time: "Manhã", icon: Coffee },
	{ id: "almoco", label: "Almoço", time: "Meio-dia", icon: Utensils },
	{ id: "lanche", label: "Lanche", time: "Tarde", icon: Sun },
	{ id: "jantar", label: "Jantar", time: "Noite", icon: Moon },
];
const sleepHistory = [6.5, 7, 6, 8, 7.5, 7];
const sleepDays = Array.from({ length: 7 }, (_, offset) => {
	const date = new Date();
	date.setDate(date.getDate() - 6 + offset);
	return {
		id: date.toLocaleDateString("pt-BR"),
		label:
			offset === 6
				? "Hoje"
				: date
						.toLocaleDateString("pt-BR", { weekday: "short" })
						.replace(".", ""),
	};
});
const historicalAverage =
	sleepHistory.reduce((sum, hours) => sum + hours, 0) / sleepHistory.length;
type Energy = "Baixa" | "Normal" | "Alta";
type Question = "resumo" | "treino" | "rotina";
const questions: { id: Question; label: string }[] = [
	{ id: "resumo", label: "Como está meu dia?" },
	{ id: "treino", label: "Resumo do treino" },
	{ id: "rotina", label: "O que falta registrar?" },
];

export default function Routine({ hosted = false }: { hosted?: boolean }) {
	const daily = useDaily(hosted);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const exercises =
		hosted && daily.plan ? daily.plan.exercises : exampleExercises;
	const planPrefix = hosted && daily.plan ? "p" + daily.plan.version + "_" : "";
	const [demoSets, setSets] = useState<string[]>([]);
	const [lastSets, setLastSets] = useState<string[][]>([]);
	const [demoMeals, setDoneMeals] = useState<string[]>([]);
	const [demoWater, setWater] = useState<number[]>([]);
	const [demoSleep, setSleep] = useState<number | null>(null);
	const [energy, setEnergy] = useState<Energy | null>(null);
	const [question, setQuestion] = useState<Question>("resumo");
	const sets = hosted
		? daily.current
				.filter(
					(r) =>
						r.kind === "set" &&
						r.value === 1 &&
						(planPrefix
							? r.item.startsWith(planPrefix)
							: !/^p[0-9]+_/.test(r.item)),
				)
				.map((r) => r.item.slice(planPrefix.length))
		: demoSets;
	const doneMeals = hosted
		? daily.current
				.filter((r) => r.kind === "meal" && r.value === 1)
				.map((r) => r.item)
		: demoMeals;
	const waterRows = daily.current.filter(
		(r) => r.kind === "water" && r.value > 0,
	);
	const water = hosted ? waterRows.map((r) => r.value) : demoWater;
	const sleep = hosted
		? (daily.current.find((r) => r.kind === "sleep")?.value ?? null)
		: demoSleep;
	const sleepHours = hosted && sleep !== null ? sleep / 60 : sleep;
	const totalWater = water.reduce((sum, amount) => sum + amount, 0);
	const waterGoal = hosted && daily.plan ? daily.plan.waterGoal : 2000;
	const history = daily.rows.filter((row) => row.value > 0);
	const progress = Math.round((sets.length / 9) * 100);
	const nextSet = exercises
		.flatMap(({ id, name }) =>
			[1, 2, 3].map((number) => ({ id: id + "-" + number, name, number })),
		)
		.find((item) => !sets.includes(item.id));
	const average =
		[...sleepHistory, ...(sleep === null ? [] : [sleep])].reduce(
			(sum, hours) => sum + hours,
			0,
		) /
		(sleepHistory.length + (sleep === null ? 0 : 1));
	const summary = `${sets.length} de 9 séries, ${doneMeals.length} de 4 refeições e ${(totalWater / 1000).toLocaleString("pt-BR")} L de água registrados. ${sleep === null ? "Seu sono de hoje ainda não foi registrado." : `Você marcou ${sleep.toLocaleString("pt-BR")} h de sono.`}`;
	const response =
		question === "resumo"
			? summary
			: question === "treino"
				? sets.length === 9
					? "As 9 séries do treino de exemplo estão marcadas. Você pode tocar em uma série para corrigir ou usar Desfazer."
					: `O treino de exemplo tem 3 exercícios. Faltam ${9 - sets.length} séries para marcar. ${sleep !== null && sleep < historicalAverage ? "Seu registro de sono ficou abaixo da média simulada. Esta prévia não adapta cargas ou prescreve treino." : "As cargas são fictícias e não foram personalizadas para você."}`
				: `${doneMeals.length < 4 ? `Faltam ${4 - doneMeals.length} refeições para marcar. ` : "As quatro refeições estão marcadas. "}${totalWater < waterGoal ? `Restam ${waterGoal - totalWater} ml para a meta fictícia de água. ` : "A meta fictícia de água foi atingida. "}${sleep === null ? "Você também pode selecionar seu sono." : "Seu sono já está registrado."}`;
	function toggleSet(id: string) {
		if (hosted) {
			void daily.write("set", planPrefix + id, sets.includes(id) ? 0 : 1);
			return;
		}
		setLastSets((history) => [...history, sets]);
		setSets((current) =>
			current.includes(id)
				? current.filter((item) => item !== id)
				: [...current, id],
		);
	}
	function undoSet() {
		const previous = lastSets.at(-1);
		if (previous) {
			setSets(previous);
			setLastSets((history) => history.slice(0, -1));
		}
	}
	return (
		<div className="routine">
			<div className="rt-heading">
				<h1>Minha rotina</h1>
				<span className="rt-preview">
					{hosted
						? location.hostname === "localhost"
							? "Teste local"
							: "Lite gratuito"
						: "Simulação"}
				</span>
			</div>
			<section className="rt-overview" aria-label="Resumo do dia">
				<svg className="rt-lanes" viewBox="0 0 520 260" aria-hidden="true">
					<g transform="rotate(-52 260 130)" fill="none" stroke="currentColor">
						{Array.from({ length: 16 }, (_, i) => i * 9).map((offset) => (
							<rect
								key={offset}
								x={-280 + offset}
								y={-84 + offset}
								width={730 - offset * 2}
								height={428 - offset * 2}
								rx={214 - offset}
								strokeWidth={offset === 54 ? 4 : 1}
							/>
						))}
					</g>
				</svg>
				<div className="rt-overview-main">
					<span className="rt-overview-label">
						{hosted && daily.plan
							? "MEU TREINO · V" + daily.plan.version
							: "TREINO DE EXEMPLO · A"}
					</span>
					<h2>Treino de força</h2>
					<p>
						{nextSet
							? nextSet.name + " · Série " + nextSet.number
							: "Todas as séries registradas."}
					</p>
					<a href={nextSet ? "#serie-" + nextSet.id : "#treino"}>
						{sets.length === 9
							? "Revisar treino"
							: sets.length
								? "Continuar treino"
								: "Começar treino"}{" "}
						<ArrowUpRight size={18} />
					</a>
				</div>
				<div className="rt-overview-progress">
					<div
						className="rt-progress-ring"
						style={{ "--progress": `${progress}%` } as CSSProperties}
					>
						<div>
							<strong data-testid="workout-progress" aria-live="polite">
								{progress}
								<small>%</small>
							</strong>
							<span>do treino</span>
						</div>
					</div>
					<span>{sets.length} de 9 séries</span>
				</div>
				<div className="rt-overview-stats">
					<div>
						<Utensils size={18} />
						<strong>
							{doneMeals.length}
							<small> / 4</small>
						</strong>
						<span>Refeições</span>
					</div>
					<div>
						<Droplets size={18} />
						<strong>
							{(totalWater / 1000).toLocaleString("pt-BR")}
							<small> L</small>
						</strong>
						<span>Água</span>
					</div>
					<div>
						<Moon size={18} />
						<strong>
							{sleepHours === null ? (
								"Sem dado"
							) : (
								<>
									{sleepHours}
									<small> h</small>
								</>
							)}
						</strong>
						<span>Sono</span>
					</div>
				</div>
			</section>
			<fieldset
				disabled={hosted && (daily.busy || !!daily.error)}
				style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
			>
				<div className="rt-grid">
					<section
						id="treino"
						className="rt-card rt-training"
						aria-labelledby="rt-training-title"
					>
						<div className="rt-section-top">
							<div className="rt-section-label">
								<Dumbbell size={19} />
								<h2 id="rt-training-title">Seu treino</h2>
							</div>
							{hosted && (
								<PlanEditor
									plan={daily.plan}
									exercises={exercises}
									busy={daily.busy}
									save={daily.savePlan}
								/>
							)}
							{!hosted && <span className="rt-tag">Exemplo A</span>}
						</div>
						<p className="rt-training-instruction">
							Toque na série para concluir. Toque de novo para desfazer.
						</p>
						<div className="rt-exercises">
							{exercises.map((exercise, index) => (
								<div key={exercise.id} className="rt-exercise">
									<div className="rt-exercise-title">
										<span className="rt-exercise-number">0{index + 1}</span>
										<div>
											<h4>{exercise.name}</h4>
											<p>{exercise.detail}</p>
										</div>
									</div>
									<div className="rt-sets">
										{[1, 2, 3].map((number) => {
											const id = `${exercise.id}-${number}`;
											const done = sets.includes(id);
											return (
												<button
													type="button"
													key={id}
													id={"serie-" + id}
													data-set={id}
													aria-current={nextSet?.id === id ? "step" : undefined}
													aria-label={`${done ? "Desfazer" : "Concluir"} série ${number}, ${exercise.name}`}
													aria-pressed={done}
													onClick={() => toggleSet(id)}
												>
													<span>
														{done && <Check size={17} aria-hidden="true" />}
														Série {number}
													</span>
													{(done || nextSet?.id === id) && (
														<small>{done ? "Desfazer" : "Concluir"}</small>
													)}
												</button>
											);
										})}
									</div>
								</div>
							))}
						</div>
						<div className="rt-card-bottom">
							<span aria-live="polite">{sets.length} de 9 séries marcadas</span>
							<button
								type="button"
								className="rt-undo"
								onClick={undoSet}
								disabled={lastSets.length === 0}
								hidden={hosted}
							>
								<Undo2 size={15} />
								Desfazer
							</button>
						</div>
						<p className="rt-footnote">
							{hosted && daily.plan
								? "Plano definido por você. Cada exercício tem três séries. Confira seu treino com um profissional."
								: "Treino ilustrativo. Edite o plano com seu treino e meta de água."}
						</p>
					</section>
					<div className="rt-side">
						<section
							id="refeicoes"
							className="rt-card"
							aria-labelledby="rt-meals-title"
						>
							<div className="rt-section-top">
								<div className="rt-section-label">
									<Utensils size={18} />
									<h2 id="rt-meals-title">Refeições</h2>
								</div>
								<span className="rt-small-count" aria-live="polite">
									{doneMeals.length}/4
								</span>
							</div>
							<div className="rt-meals">
								{meals.map((meal) => {
									const Icon = meal.icon;
									const done = doneMeals.includes(meal.id);
									return (
										<button
											type="button"
											key={meal.id}
											data-meal={meal.id}
											aria-pressed={done}
											onClick={() =>
												hosted
													? void daily.write("meal", meal.id, done ? 0 : 1)
													: setDoneMeals((current) =>
															done
																? current.filter((id) => id !== meal.id)
																: [...current, meal.id],
														)
											}
										>
											<Icon size={19} />
											<strong>{meal.label}</strong>
											<span>{done ? "Registrado" : meal.time}</span>
											{done ? (
												<CircleCheck size={16} />
											) : (
												<span className="rt-meal-ring" />
											)}
										</button>
									);
								})}
							</div>
							<p className="rt-footnote">
								Toque de novo para desfazer. Sem estimativa de calorias.
							</p>
						</section>
						<section
							id="agua"
							className="rt-card"
							aria-labelledby="rt-water-title"
						>
							<div className="rt-section-top">
								<div className="rt-section-label">
									<Droplets size={19} />
									<h2 id="rt-water-title">Água</h2>
								</div>
								<span className="rt-tag">
									{hosted && daily.plan ? "Meta pessoal" : "Meta de exemplo"} ·{" "}
									{(waterGoal / 1000).toLocaleString("pt-BR")} L
								</span>
							</div>
							<div className="rt-water-value">
								<strong data-testid="water-total" aria-live="polite">
									{(totalWater / 1000).toLocaleString("pt-BR")}
									<small> L</small>
								</strong>
								<span>
									{totalWater < waterGoal
										? `Restam ${waterGoal - totalWater} ml`
										: "Meta de exemplo atingida"}
								</span>
							</div>
							<progress
								aria-label="Progresso da meta de água"
								value={Math.min(totalWater, waterGoal)}
								max={waterGoal}
							/>
							<div className="rt-water-actions">
								{[250, 500].map((amount) => (
									<button
										type="button"
										key={amount}
										data-water={amount}
										onClick={() =>
											hosted
												? void daily.write("water", crypto.randomUUID(), amount)
												: setWater((current) => [...current, amount])
										}
									>
										+ {amount} ml
									</button>
								))}
								<button
									type="button"
									className="rt-undo"
									data-testid="water-undo"
									disabled={water.length === 0}
									onClick={() =>
										hosted
											? void daily.write(
													"water",
													waterRows.at(-1)?.item ?? "",
													0,
												)
											: setWater((current) => current.slice(0, -1))
									}
									aria-label="Desfazer último registro de água"
								>
									<Undo2 size={17} />
								</button>
							</div>
						</section>
					</div>
					<section
						id="sono"
						className="rt-card rt-sleep"
						aria-labelledby="rt-sleep-title"
					>
						<div className="rt-sleep-controls">
							<div className="rt-section-top">
								<div className="rt-section-label">
									<Moon size={19} />
									<h2 id="rt-sleep-title">Como foi sua noite?</h2>
								</div>
							</div>
							<p>Selecione as horas de sono de hoje.</p>
							<div className="rt-sleep-options">
								{[5, 6, 7, 8, 9].map((hours) => (
									<button
										type="button"
										key={hours}
										data-sleep={hours}
										aria-pressed={sleepHours === hours}
										onClick={() =>
											hosted
												? void daily.write(
														"sleep",
														"night",
														sleepHours === hours ? 0 : hours * 60,
													)
												: setSleep((current) =>
														current === hours ? null : hours,
													)
										}
									>
										{hours} h
									</button>
								))}
							</div>
							<span className="rt-footnote">
								Toque novamente para limpar o registro de hoje.
							</span>
						</div>
						{!hosted && (
							<div className="rt-sleep-history">
								<div className="rt-sleep-stat">
									<span>Histórico simulado</span>
									<strong data-testid="sleep-average" aria-live="polite">
										{average.toLocaleString("pt-BR", {
											maximumFractionDigits: 1,
										})}{" "}
										h <small>em média</small>
									</strong>
								</div>
								<p
									className="rt-sleep-delta"
									data-testid="sleep-delta"
									aria-live="polite"
								>
									{sleep === null
										? "Selecione hoje para comparar com as 6 noites anteriores."
										: `${Math.abs(sleep - historicalAverage).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h ${sleep >= historicalAverage ? "acima" : "abaixo"} da média das 6 noites anteriores (${historicalAverage.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} h).`}
								</p>
								<div
									className="rt-bars"
									role="img"
									aria-label={`Sono dos últimos dias: ${sleepHistory.join(", ")} horas. Hoje: ${sleep === null ? "sem registro" : `${sleep} horas`}. Média ${average.toFixed(1)} horas.`}
								>
									{[...sleepHistory, sleep].map((hours, day) => (
										<div
											key={sleepDays[day]?.id}
											className={day === 6 ? "rt-bar-day today" : "rt-bar-day"}
										>
											<div className="rt-bar-track">
												<span
													style={{ height: `${((hours ?? 0) / 10) * 100}%` }}
												/>
											</div>
											<span>{sleepDays[day]?.label}</span>
										</div>
									))}
								</div>
							</div>
						)}
					</section>
				</div>
			</fieldset>
			{hosted && (
				<section className="rt-card rt-records">
					<h2>Seus registros</h2>
					<p role="status" data-testid="daily-status">
						{daily.busy
							? "Salvando ou carregando…"
							: daily.error || "Registros salvos na sua conta."}
					</p>
					<a href="/api/daily/export" download>
						Exportar JSON
					</a>
					<details>
						<summary>Histórico</summary>
						{history.length ? (
							history.map((row) => {
								const version = /^p([0-9]+)_/.exec(row.item);
								const [key, num] = row.item.replace(/^p[0-9]+_/, "").split("-");
								const oldExercises = version
									? (daily.plans.find((p) => p.version === Number(version[1]))
											?.exercises ?? [])
									: exampleExercises;
								const title =
									row.kind === "set"
										? (oldExercises.find((ex) => ex.id === key)?.name ??
												"Exercício") +
											" · série " +
											num +
											(version ? " · v" + version[1] : " · exemplo")
										: row.kind === "meal"
											? (meals.find((meal) => meal.id === row.item)?.label ??
												"Refeição")
											: row.kind === "water"
												? "Água · " + row.value + " ml"
												: "Sono · " +
													(row.value / 60).toLocaleString("pt-BR") +
													" h";
								return (
									<p key={JSON.stringify([row.day, row.kind, row.item])}>
										<time dateTime={row.day}>
											{row.day.split("-").reverse().join("/")}
										</time>{" "}
										{title}
									</p>
								);
							})
						) : (
							<p>Sem registros.</p>
						)}
					</details>
					{confirmDelete ? (
						<div>
							<p>Excluir todos os seus registros? Esta ação é permanente.</p>
							<button
								type="button"
								disabled={daily.busy}
								onClick={() => {
									void daily.erase();
									setConfirmDelete(false);
								}}
							>
								Confirmar exclusão
							</button>
							<button type="button" onClick={() => setConfirmDelete(false)}>
								Cancelar
							</button>
						</div>
					) : (
						<button type="button" onClick={() => setConfirmDelete(true)}>
							Excluir meus registros
						</button>
					)}
				</section>
			)}
			{!hosted && (
				<section
					id="coach"
					className="rt-coach"
					aria-labelledby="rt-coach-title"
				>
					<div className="rt-coach-heading">
						<span className="rt-coach-icon">
							<Sparkles size={21} />
						</span>
						<div>
							<p className="rt-eyebrow">COACH · SIMULAÇÃO</p>
							<h2 id="rt-coach-title">Como está sua energia hoje?</h2>
						</div>
					</div>
					<div className="rt-energy">
						<div className="rt-chips">
							{(["Baixa", "Normal", "Alta"] as const).map((level) => (
								<button
									type="button"
									key={level}
									data-energy={level.toLowerCase()}
									aria-pressed={energy === level}
									onClick={() => setEnergy(level)}
								>
									{level}
								</button>
							))}
						</div>
						<p
							className="rt-energy-response"
							data-testid="energy-response"
							aria-live="polite"
						>
							{energy === null
								? "Escolha como você se sente agora."
								: energy === "Baixa"
									? "Energia baixa registrada. Seu check-in fica visível junto do sono e da rotina, sem alterar o treino de exemplo."
									: energy === "Alta"
										? "Energia alta registrada. Acompanhe as séries já marcadas e mantenha o registro do seu dia."
										: "Energia normal registrada. Vamos acompanhar seu dia, um registro por vez."}
						</p>
					</div>
					<div className="rt-chips">
						{questions.map((item) => (
							<button
								type="button"
								key={item.id}
								data-question={item.id}
								aria-pressed={question === item.id}
								onClick={() => setQuestion(item.id)}
							>
								{item.label}
								<ArrowUpRight size={14} />
							</button>
						))}
					</div>
					<p
						className="rt-response"
						data-testid="coach-response"
						aria-live="polite"
					>
						{response}
					</p>
					<span className="rt-footnote">
						Respostas locais, sem IA conectada. Nenhuma orientação clínica ou
						prescrição.
					</span>
				</section>
			)}
			<p className="rt-disclaimer">
				<Check size={14} />
				{hosted
					? "Seus registros ficam vinculados à sua conta. As versões anteriores do plano ficam no arquivo de exportação."
					: "Tudo fica apenas nesta página e é apagado ao atualizar. Nenhuma conta, envio ou cobrança."}
			</p>
		</div>
	);
}
