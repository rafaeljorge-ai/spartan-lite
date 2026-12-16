import { useEffect, useRef, useState, type FormEvent } from "react";
import {
	ArrowLeft,
	ArrowRight,
	Check,
	ChevronRight,
	CircleHelp,
	Dumbbell,
	House,
	LockKeyhole,
	Moon,
	Plus,
	RotateCw,
	Settings2,
	ShieldCheck,
	Sun,
	X,
} from "lucide-react";
import changelog from "../CHANGELOG.md?raw";

type Screen = "inicio" | "treino" | "configuracao";
type Health =
	| { state: "loading" }
	| { state: "error" }
	| { state: "ok"; version: string; build: string };
type Entry = {
	id: number;
	exercise: string;
	sets: number;
	reps: number;
	load: number;
};
const steps = ["Sua instância", "Acesso pessoal", "Seu assistente"];
const icons = { inicio: House, treino: Dumbbell, configuracao: Settings2 };
const navigation: { id: Screen; label: string }[] = [
	{ id: "inicio", label: "Visão geral" },
	{ id: "treino", label: "Meu treino" },
	{ id: "configuracao", label: "Configurações" },
];

function publicNotes(source: string) {
	let internal = false;
	return source
		.split("\n")
		.filter((line) => {
			if (/^#{1,2} /.test(line)) internal = false;
			if (/^### /.test(line)) internal = line.trim() === "### Interno";
			return !internal && line.trim() !== "# Changelog";
		})
		.join("\n")
		.trim();
}

export default function App() {
	const [screen, setScreen] = useState<Screen>("inicio");
	const [setup, setSetup] = useState(true);
	const [step, setStep] = useState(0);
	const [dark, setDark] = useState(
		() => window.matchMedia("(prefers-color-scheme: dark)").matches,
	);
	const [health, setHealth] = useState<Health>({ state: "loading" });
	const [attempt, setAttempt] = useState(0);
	const [entries, setEntries] = useState<Entry[]>([]);
	const [notice, setNotice] = useState("");
	const releaseDialog = useRef<HTMLDialogElement>(null);
	const exerciseDialog = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		document.documentElement.dataset.theme = dark ? "dark" : "light";
	}, [dark]);
	useEffect(() => {
		const controller = new AbortController();
		const timeout = window.setTimeout(() => controller.abort(), 8000);
		let active = true;
		setHealth({ state: "loading" });
		void fetch(`/api/health?attempt=${attempt}`, {
			signal: controller.signal,
			cache: "no-store",
		})
			.then(async (response) => {
				if (!response.ok) throw new Error("health");
				const data: unknown = await response.json();
				if (
					!data ||
					typeof data !== "object" ||
					!("ok" in data) ||
					data.ok !== true ||
					!("version" in data) ||
					typeof data.version !== "string" ||
					!("build" in data) ||
					typeof data.build !== "string"
				)
					throw new Error("contract");
				if (active)
					setHealth({ state: "ok", version: data.version, build: data.build });
			})
			.catch(() => {
				if (active) setHealth({ state: "error" });
			})
			.finally(() => window.clearTimeout(timeout));
		return () => {
			active = false;
			controller.abort();
			window.clearTimeout(timeout);
		};
	}, [attempt]);

	function saveExercise(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		const data = new FormData(form);
		const exercise = String(data.get("exercise") ?? "").trim();
		const sets = Number(data.get("sets"));
		const reps = Number(data.get("reps"));
		const load = Number(data.get("load"));
		if (
			!exercise ||
			exercise.length > 80 ||
			!Number.isInteger(sets) ||
			sets < 1 ||
			sets > 50 ||
			!Number.isInteger(reps) ||
			reps < 1 ||
			reps > 100 ||
			!Number.isFinite(load) ||
			load < 0 ||
			load > 500
		)
			return;
		setEntries((current) => [
			...current,
			{ id: Date.now(), exercise, sets, reps, load },
		]);
		exerciseDialog.current?.close();
		form.reset();
		setNotice(
			"Exercício adicionado à demonstração. Ao atualizar a página, ele será removido.",
		);
	}

	function navigate(next: Screen) {
		setScreen(next);
		setSetup(false);
		setNotice("");
	}
	const date = new Intl.DateTimeFormat("pt-BR", {
		weekday: "long",
		day: "numeric",
		month: "long",
	}).format(new Date());
	const currentIcon = icons[screen];
	const CurrentIcon = currentIcon;

	return (
		<div className="app-shell">
			<aside className="sidebar">
				<button
					type="button"
					className="brand"
					onClick={() => navigate("inicio")}
				>
					<img src="/brand/icone.svg" alt="" width="36" height="36" />
					<span>Spartan Lite</span>
				</button>
				<div className="sidebar-body">
					<p className="eyebrow nav-caption">SEU ESPAÇO</p>
					<nav aria-label="Navegação principal">
						{navigation.map(({ id, label }) => {
							const Icon = icons[id];
							return (
								<button
									type="button"
									key={id}
									className={`nav-item ${!setup && screen === id ? "selected" : ""}`}
									onClick={() => navigate(id)}
									aria-current={!setup && screen === id ? "page" : undefined}
								>
									<Icon size={19} />
									<span>{label}</span>
									{!setup && screen === id && <span className="nav-dot" />}
								</button>
							);
						})}
					</nav>
					<div className="sidebar-note">
						<ShieldCheck size={20} />
						<p>
							Seu ritmo.
							<br />
							<strong>Seu espaço pessoal.</strong>
						</p>
						<span>Uma instância, uma pessoa.</span>
					</div>
				</div>
				<div className="sidebar-footer">
					<span className="prototype-label">Prévia local</span>
					<button
						type="button"
						className="version"
						onClick={() => releaseDialog.current?.showModal()}
						aria-label="Abrir novidades da versão"
					>
						{health.state === "ok" ? `v${health.version}` : "Novidades"}
						<ChevronRight size={14} />
					</button>
				</div>
			</aside>

			<div className="main-area">
				<header className="topbar">
					<span className="breadcrumb">
						<CurrentIcon size={16} />
						{setup
							? "Primeiro acesso"
							: navigation.find((item) => item.id === screen)?.label}
					</span>
					<div className="header-actions">
						<span className="demo-pill">Demonstração</span>
						<button
							type="button"
							className="icon-button"
							onClick={() => setDark(!dark)}
							aria-label={dark ? "Ativar tema claro" : "Ativar tema escuro"}
						>
							{dark ? <Sun size={19} /> : <Moon size={19} />}
						</button>
					</div>
				</header>
				<main id="conteudo">
					{setup ? (
						<section className="setup-layout">
							<div className="setup-intro">
								<p className="eyebrow">UM COMEÇO NO SEU RITMO</p>
								<h1>
									Um espaço para
									<br />
									cuidar da sua rotina.
								</h1>
								<p>
									Treino, progresso e um pouco mais de constância. Tudo em um
									lugar que é seu.
								</p>
								<div className="setup-steps">
									{steps.map((label, index) => (
										<div
											key={label}
											className={`step ${index === step ? "active" : ""}`}
											aria-current={index === step ? "step" : undefined}
										>
											<span>
												{index < step ? <Check size={16} /> : `0${index + 1}`}
											</span>
											<strong>{label}</strong>
										</div>
									))}
								</div>
								<p className="demo-explanation">
									<CircleHelp size={17} />
									Esta é uma prévia interativa. Nenhuma conta é criada e nenhuma
									chave é solicitada.
								</p>
							</div>
							<div className="setup-card panel">
								<div className="feature-icon">
									{step === 0 ? (
										<House size={27} />
									) : step === 1 ? (
										<LockKeyhole size={27} />
									) : (
										<Settings2 size={27} />
									)}
								</div>
								<p className="eyebrow">ETAPA {step + 1} DE 3 · SIMULAÇÃO</p>
								<h2>
									{step === 0
										? "Seu espaço começa aqui."
										: step === 1
											? "Acesso só seu."
											: "Assistência, quando precisar."}
								</h2>
								<p>
									{step === 0
										? "Antes do primeiro uso real, a instalação precisará confirmar os recursos e proteger sua instância."
										: step === 1
											? "Na versão funcional, uma credencial exclusiva da instalação protegerá o primeiro acesso. A recuperação também terá uma etapa segura."
											: "Você poderá conectar o OpenRouter com sua própria chave. O sistema escolherá o modelo e mostrará os custos antes de um teste pago."}
								</p>
								<div className="setup-details">
									{step === 0 ? (
										<>
											<strong>O que esta prévia permite</strong>
											<span>
												<Check size={16} />
												Conhecer o painel e o primeiro acesso
											</span>
											<span>
												<Check size={16} />
												Experimentar um registro fictício
											</span>
										</>
									) : step === 1 ? (
										<>
											<strong>Proteção ainda não implementada</strong>
											<span>Não use esta prévia para dados pessoais.</span>
											<span>
												Conta, login e recuperação serão validados em uma
												próxima etapa.
											</span>
										</>
									) : (
										<>
											<strong>Continue também sem IA</strong>
											<span>O registro manual faz parte da experiência.</span>
											<span>
												Telegram será opcional. Não há integração ativa nesta
												prévia.
											</span>
										</>
									)}
								</div>
								<button
									type="button"
									className="primary wide"
									onClick={() =>
										step < 2 ? setStep(step + 1) : setSetup(false)
									}
								>
									{step < 2 ? "Continuar demonstração" : "Explorar meu painel"}
									<ArrowRight size={17} />
								</button>
								{step > 0 && (
									<button
										type="button"
										className="text-button wide"
										onClick={() => setStep(step - 1)}
									>
										<ArrowLeft size={16} />
										Voltar
									</button>
								)}
								<span className="fine-print">
									Sem envio de dados ou cobrança nesta demonstração.
								</span>
							</div>
						</section>
					) : screen === "configuracao" ? (
						<section className="content-section">
							<p className="eyebrow">DO SEU JEITO</p>
							<h1>Seu espaço, suas escolhas.</h1>
							<p className="page-description">
								Veja o que já pode experimentar e o que ainda está em
								construção.
							</p>
							<div className="panel settings-panel">
								<div>
									<h2>Aparência</h2>
									<p>Escolha o tema mais confortável para você.</p>
								</div>
								<button
									type="button"
									className="secondary"
									onClick={() => setDark(!dark)}
								>
									{dark ? <Sun size={18} /> : <Moon size={18} />}
									{dark ? "Usar tema claro" : "Usar tema escuro"}
								</button>
								<div className="settings-divider" />
								<div>
									<h2>Primeiro acesso</h2>
									<p>Revisite as três etapas simuladas da configuração.</p>
								</div>
								<button
									type="button"
									className="secondary"
									onClick={() => {
										setStep(0);
										setSetup(true);
									}}
								>
									Ver demonstração
									<ArrowRight size={16} />
								</button>
								<div className="settings-divider" />
								<div>
									<h2>Conta e integrações</h2>
									<p>
										Login, recuperação, OpenRouter e Telegram ainda não estão
										disponíveis.
									</p>
								</div>
								<span className="muted-tag">Em construção</span>
							</div>
						</section>
					) : (
						<section className="content-section">
							<p className="eyebrow date-label">{date}</p>
							<div className="page-heading">
								<div>
									<h1>{screen === "inicio" ? "Hoje" : "Meu treino"}</h1>
									<p className="page-description">
										{screen === "inicio"
											? "Acompanhe os exercícios desta sessão."
											: "Experimente registrar um exercício com dados fictícios."}
									</p>
								</div>
							</div>
							<div className="workspace-grid">
								<div className="primary-column">
									<article className="workout-hero panel">
										<div className="hero-top">
											<span className="eyebrow">
												{screen === "inicio" ? "SEU TREINO" : "REGISTRO MANUAL"}
											</span>
											<Dumbbell size={25} />
										</div>
										<h2>
											{entries.length
												? "Treino em andamento"
												: "Comece seu treino"}
										</h2>
										<p>
											Informe o exercício, as séries, as repetições e a carga.
										</p>
										<button
											type="button"
											className="primary"
											onClick={() => exerciseDialog.current?.showModal()}
										>
											<Plus size={18} />
											Registrar exercício
										</button>
										<div className="hero-bottom">
											<span className="small-dot" />
											Sem plano de treino ativo
											<span>Você está explorando uma prévia</span>
										</div>
									</article>
									<section className="panel history-panel">
										<div className="section-heading">
											<h2>Registros desta sessão</h2>
											<span className="count">{entries.length}</span>
										</div>
										{entries.length === 0 ? (
											<div className="empty-state">
												<div className="empty-icon">
													<Dumbbell size={25} />
												</div>
												<h3>Seu histórico começa aqui.</h3>
												<p>
													Os exercícios que você adicionar aparecerão neste
													espaço.
												</p>
												<button
													type="button"
													className="text-button"
													onClick={() => exerciseDialog.current?.showModal()}
												>
													Adicionar primeiro exercício
													<ArrowRight size={16} />
												</button>
											</div>
										) : (
											<ul className="entry-list">
												{entries.map((entry) => (
													<li key={entry.id}>
														<span className="entry-icon">
															<Dumbbell size={21} />
														</span>
														<div>
															<strong>{entry.exercise}</strong>
															<span>
																{entry.sets} séries · {entry.reps} repetições ·{" "}
																{entry.load.toLocaleString("pt-BR")} kg
															</span>
														</div>
														<span className="entry-status">
															<Check size={15} />
															Na prévia
														</span>
													</li>
												))}
											</ul>
										)}
										<p className="history-note">
											Dados temporários, mantidos apenas na memória desta
											página. Atualizar a página apaga os registros.
										</p>
									</section>
								</div>
								<aside className="context-column">
									<div className="panel session-card">
										<p className="eyebrow">NESTA SESSÃO</p>
										<div className="session-count">
											{entries.length.toString().padStart(2, "0")}
											<span>
												{entries.length === 1
													? "exercício registrado"
													: "exercícios registrados"}
											</span>
										</div>
										<div className="session-line">
											<span>Séries no total</span>
											<strong>
												{entries.reduce((sum, entry) => sum + entry.sets, 0)}
											</strong>
										</div>
									</div>
									<div className="quiet-note">
										<ShieldCheck size={22} />
										<h3>Você no controle.</h3>
										<p>
											Esta prévia não envia seus registros para uma IA. Use
											apenas exemplos fictícios.
										</p>
									</div>
									<div className="coming-next">
										<span className="eyebrow">NO HORIZONTE</span>
										<h3>Uma visão mais completa.</h3>
										<p>
											Corrida, alimentação e evolução chegarão nas próximas
											etapas.
										</p>
									</div>
								</aside>
							</div>
						</section>
					)}
					{notice && (
						<div className="notice" role="status">
							<Check size={18} />
							<span>{notice}</span>
							<button
								type="button"
								className="icon-button"
								aria-label="Fechar confirmação"
								onClick={() => setNotice("")}
							>
								<X size={16} />
							</button>
						</div>
					)}
					<footer className="runtime-status">
						<span className={`health-dot ${health.state}`} />
						<span role="status">
							{health.state === "loading"
								? "Verificando comunicação com a API…"
								: health.state === "error"
									? "API indisponível. A demonstração continua acessível."
									: "API conectada"}
						</span>
						{health.state === "error" && (
							<button
								type="button"
								className="text-button"
								onClick={() => setAttempt(attempt + 1)}
							>
								<RotateCw size={14} />
								Tentar novamente
							</button>
						)}
						{health.state === "ok" && (
							<span className="build-label">Build {health.build}</span>
						)}
					</footer>
				</main>
			</div>

			<dialog ref={exerciseDialog} aria-labelledby="exercise-title">
				<form onSubmit={saveExercise}>
					<div className="dialog-heading">
						<div>
							<p className="eyebrow">REGISTRO DE DEMONSTRAÇÃO</p>
							<h2 id="exercise-title">Cada exercício conta.</h2>
						</div>
						<button
							type="button"
							className="icon-button"
							aria-label="Fechar registro"
							onClick={() => exerciseDialog.current?.close()}
						>
							<X size={21} />
						</button>
					</div>
					<p className="dialog-description">
						Use um exemplo fictício. O registro será apagado ao atualizar esta
						página.
					</p>
					<label>
						Exercício
						<input
							autoFocus
							name="exercise"
							required
							maxLength={80}
							placeholder="Ex.: agachamento livre"
						/>
					</label>
					<div className="form-row">
						<label>
							Séries
							<input
								name="sets"
								type="number"
								min="1"
								max="50"
								defaultValue="3"
								required
							/>
						</label>
						<label>
							Repetições
							<input
								name="reps"
								type="number"
								min="1"
								max="100"
								defaultValue="10"
								required
							/>
						</label>
						<label>
							Carga (kg)
							<input
								name="load"
								type="number"
								min="0"
								max="500"
								step="0.5"
								defaultValue="0"
								required
							/>
						</label>
					</div>
					<p className="fine-print">
						Informe 0 kg para um exercício sem carga externa. Esta tela registra
						um exemplo, sem prescrever um treino.
					</p>
					<button className="primary wide" type="submit">
						<Plus size={18} />
						Adicionar à demonstração
					</button>
				</form>
			</dialog>
			<dialog
				ref={releaseDialog}
				className="release-dialog"
				aria-labelledby="release-title"
			>
				<div className="dialog-heading">
					<div>
						<p className="eyebrow">SPARTAN LITE</p>
						<h2 id="release-title">Novidades</h2>
					</div>
					<button
						type="button"
						className="icon-button"
						aria-label="Fechar novidades"
						onClick={() => releaseDialog.current?.close()}
					>
						<X size={21} />
					</button>
				</div>
				<div className="release-notes">
					{publicNotes(changelog)
						.split("\n")
						.map((line) =>
							line.startsWith("## ") ? (
								<h3 key={line}>
									{line.slice(3).replaceAll("[", "").replaceAll("]", "")}
								</h3>
							) : line.startsWith("### ") ? (
								<h4 key={line}>{line.slice(4)}</h4>
							) : line.trim() ? (
								<p key={line}>{line.replace(/^- /, "• ")}</p>
							) : null,
						)}
				</div>
				<p className="fine-print">
					Protótipo local. Instalação, persistência e uso real ainda precisam de
					validação.
				</p>
			</dialog>
		</div>
	);
}
