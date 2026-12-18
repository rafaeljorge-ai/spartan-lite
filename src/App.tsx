import { useEffect, useRef, useState } from "react";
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
	Droplets,
	Utensils,
	RotateCw,
	Settings2,
	Sun,
	X,
} from "lucide-react";
import changelog from "../CHANGELOG.md?raw";

import { published, Privacy } from "./Privacy";
import Routine from "./Routine";
type Health =
	| { state: "loading" }
	| { state: "error" }
	| { state: "ok"; version: string; build: string };
const steps = ["Sua instância", "Acesso pessoal", "Seu assistente"];
const navigation = [
	{ id: "coach", label: "Hoje", icon: House },
	{ id: "treino", label: "Treino", icon: Dumbbell },
	{ id: "refeicoes", label: "Refeições", icon: Utensils },
	{ id: "agua", label: "Água", icon: Droplets },
	{ id: "sono", label: "Sono", icon: Moon },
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

export default function App({
	logout,
	eraseAccount,
}: {
	logout?: () => void;
	eraseAccount?: () => void;
}) {
	const [confirmErase, setConfirmErase] = useState(false);
	const hosted = Boolean(logout);
	const [screen, setScreen] = useState("coach");
	const [setup, setSetup] = useState(false);
	const [step, setStep] = useState(0);
	const [dark, setDark] = useState(
		() => window.matchMedia("(prefers-color-scheme: dark)").matches,
	);
	const [health, setHealth] = useState<Health>({ state: "loading" });
	const [attempt, setAttempt] = useState(0);
	const releaseDialog = useRef<HTMLDialogElement>(null);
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

	function navigate(next: string) {
		setConfirmErase(false);
		setScreen(next);
		setSetup(false);
		requestAnimationFrame(() => {
			if (next === "coach" || next === "configuracao") window.scrollTo(0, 0);
			else document.getElementById(next)?.scrollIntoView({ block: "start" });
		});
	}
	return (
		<div className="app-shell">
			<aside className="sidebar">
				<button
					type="button"
					className="brand"
					onClick={() => navigate("coach")}
				>
					<img src="/brand/icone.svg" alt="" width="36" height="36" />
					<span>
						Spartan <small>Lite</small>
					</span>
				</button>
				<div className="sidebar-body">
					<nav aria-label="Navegação principal">
						{navigation.map(({ id, label, icon: Icon }) => {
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
				</div>
				<div className="sidebar-footer">
					<span className="prototype-label">
						{hosted ? "Lite gratuito" : "Prévia local"}
					</span>
				</div>
			</aside>

			<div className="main-area">
				<header className="topbar">
					<span className="breadcrumb">
						{setup
							? "Primeiro acesso"
							: screen === "configuracao"
								? "Configurações"
								: new Intl.DateTimeFormat("pt-BR", {
										weekday: "long",
										day: "numeric",
										month: "long",
									}).format(new Date())}
					</span>
					<div className="header-actions">
						<button
							type="button"
							className="icon-button"
							aria-label="Configurações"
							onClick={() => navigate("configuracao")}
						>
							<Settings2 size={19} />
						</button>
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
											<span>Marque séries e refeições com um toque.</span>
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
										step < 2 ? setStep(step + 1) : navigate("coach")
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
								Gerencie sua experiência no Spartan.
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
								{hosted ? (
									<>
										<div className="settings-divider" />
										<div>
											<h2>Sua conta</h2>
											<p>Use a chave de acesso para voltar à sua rotina.</p>
										</div>
										<button
											type="button"
											className="secondary"
											onClick={logout}
										>
											Sair da conta
										</button>
										<div className="settings-divider" />
										<div>
											{published && <Privacy />}
											<h2>Excluir conta</h2>
											<p>
												Apaga permanentemente seus registros, planos e acesso ao
												Spartan.
											</p>
										</div>
										<div>
											{confirmErase ? (
												<>
													<button
														type="button"
														className="secondary erase"
														onClick={() => {
															setConfirmErase(false);
															eraseAccount?.();
														}}
													>
														Excluir conta definitivamente
													</button>
													<button
														type="button"
														className="text-button"
														onClick={() => setConfirmErase(false)}
													>
														Cancelar
													</button>
												</>
											) : (
												<button
													type="button"
													className="secondary erase"
													onClick={() => setConfirmErase(true)}
												>
													Excluir minha conta
												</button>
											)}
										</div>
									</>
								) : (
									<>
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
												Login, recuperação, OpenRouter e Telegram ainda não
												estão disponíveis.
											</p>
										</div>
										<span className="muted-tag">Em construção</span>
									</>
								)}
							</div>
						</section>
					) : null}
					<div hidden={setup || screen === "configuracao"}>
						<Routine hosted={hosted} />
					</div>
					<footer className="runtime-status">
						<span className={`health-dot ${health.state}`} />
						<span role="status">
							{health.state === "loading"
								? "Verificando comunicação com a API…"
								: health.state === "error"
									? "API indisponível."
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
						<button
							type="button"
							className="version"
							onClick={() => releaseDialog.current?.showModal()}
							aria-label="Abrir novidades da versão"
						>
							{health.state === "ok" ? `v${health.version}` : "Novidades"}
							<ChevronRight size={14} />
						</button>
					</footer>
				</main>
			</div>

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
					{published
						? "Spartan Lite gratuito"
						: "Protótipo local. Use apenas registros fictícios."}
				</p>
			</dialog>
		</div>
	);
}
