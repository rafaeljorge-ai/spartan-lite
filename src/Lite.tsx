import {
	startRegistration,
	startAuthentication,
} from "@simplewebauthn/browser";
import { useEffect, useState, useRef } from "react";
import { ArrowRight, KeyRound } from "lucide-react";
import { published, Privacy } from "./Privacy";
import App from "./App";
import "./lite.css";

async function auth<T = { authenticated: boolean; recoveryCode?: string }>(
	path: string,
	data?: unknown,
) {
	const response = await fetch("/api/auth/" + path, {
		cache: "no-store",
		...(data === undefined
			? {}
			: {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(data),
				}),
	});
	if (response.status === 409) throw new Error("full");
	if (!response.ok) throw new Error("auth");
	return response.json() as Promise<T>;
}

export default function Lite() {
	const channel = useRef<BroadcastChannel | null>(null);
	const [screen, setScreen] = useState<
		"check" | "welcome" | "recover" | "account" | "code" | "offline"
	>("check");
	const [code, setCode] = useState("");
	const [consent, setConsent] = useState(false);
	const [busy, setBusy] = useState(false);
	const [error, setError] = useState("");
	useEffect(() => {
		let active = true;
		auth("session")
			.then((data) => {
				if (active)
					setScreen(data.authenticated === true ? "account" : "welcome");
			})
			.catch(() => {
				if (active) setScreen("offline");
			});
		const sync = new BroadcastChannel("spartan-session");
		channel.current = sync;
		sync.onmessage = () => location.reload();
		const resume = (event: PageTransitionEvent) => {
			if (event.persisted) location.reload();
		};
		window.addEventListener("pageshow", resume);
		return () => {
			active = false;
			sync.close();
			window.removeEventListener("pageshow", resume);
		};
	}, []);
	async function perform(
		action: "login" | "register" | "recover" | "logout" | "erase",
	) {
		if (busy) return;
		setBusy(true);
		setError("");
		try {
			if (action === "erase") {
				const res = await fetch("/api/auth/account", {
					method: "DELETE",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ confirm: "DELETE" }),
				});
				if (!res.ok) throw new Error("erase");
				setConsent(false);
				setScreen("welcome");
			} else if (action === "logout") {
				setConsent(false);
				await auth("logout", {});
				setScreen("welcome");
			} else {
				const credential =
					action === "login"
						? await startAuthentication({
								optionsJSON: await auth<
									Parameters<typeof startAuthentication>[0]["optionsJSON"]
								>("login/options", {}),
							})
						: await startRegistration({
								optionsJSON: await auth<
									Parameters<typeof startRegistration>[0]["optionsJSON"]
								>(
									action + "/options",
									action === "recover"
										? { code: code.trim() }
										: published && action === "register"
											? { consent: "lite-v1" }
											: {},
								),
							});
				const data = await auth(action + "/verify", credential);
				if (data.authenticated !== true) throw new Error();
				setCode(data.recoveryCode || "");
				setScreen(data.recoveryCode ? "code" : "account");
			}
			channel.current?.postMessage("changed");
		} catch (e) {
			setError(
				e instanceof Error && e.message === "full"
					? "O piloto atingiu o limite de contas. Se já tem uma, entre com sua chave."
					: action === "erase"
						? "Não foi possível confirmar a exclusão. Entre novamente e confira."
						: action === "logout"
							? "Não foi possível sair. Tente de novo."
							: "Não foi possível concluir. Confira a chave ou o código e tente novamente.",
			);
		} finally {
			setBusy(false);
		}
	}
	if (screen === "account")
		return (
			<>
				{error && <p role="alert">{error}</p>}
				<App
					eraseAccount={() => void perform("erase")}
					logout={() => void perform("logout")}
				/>
			</>
		);
	return (
		<main className="lite-access">
			<div className="access-art">
				<div className="brand">
					<img src="/brand/icone.svg" width="42" height="42" alt="" />
					<span>
						Spartan <small>Lite</small>
					</span>
				</div>
				<svg
					className="lane-art"
					aria-hidden="true"
					viewBox="0 0 640 700"
					preserveAspectRatio="xMidYMid slice"
				>
					<g transform="rotate(35 320 350)" fill="none">
						{Array.from({ length: 21 }, (_, i) => i * 10).map((offset) => (
							<rect
								key={offset}
								x={92 + offset}
								y={-250 + offset}
								width={456 - offset * 2}
								height={1190 - offset * 2}
								rx={228 - offset}
								stroke="currentColor"
								strokeOpacity={offset === 80 ? 1 : 0.15 + offset * 0.0016}
								strokeWidth={offset === 80 ? 5 : 1.2}
							/>
						))}
						<circle cx="468" cy="328" r="12" fill="currentColor" />
					</g>
				</svg>
				<img className="access-mark" src="/brand/simbolo.svg" alt="" />
			</div>
			<section className="panel">
				{screen === "check" ? (
					<p role="status">Verificando sua conta…</p>
				) : screen === "offline" ? (
					<>
						<h1>Conexão indisponível</h1>
						<button
							type="button"
							className="secondary"
							onClick={() => location.reload()}
						>
							Tentar novamente
						</button>
					</>
				) : screen === "code" ? (
					<>
						<h1>Guarde seu código</h1>
						<p>
							Salve este código no seu gerenciador de senhas. Ele aparece uma
							vez e permite recuperar a conta se você perder a chave. Não
							compartilhe.
						</p>
						<code data-testid="recovery-code">{code}</code>
						<button
							type="button"
							className="primary"
							onClick={() => {
								setCode("");
								setScreen("account");
							}}
						>
							Guardei meu código
						</button>
					</>
				) : (
					<>
						<h1>
							{screen === "recover"
								? "Recuperar conta"
								: "Seu treino, série por série."}
						</h1>
						<p>
							{screen === "recover"
								? "Use o código de recuperação para trocar sua chave. As sessões anteriores serão encerradas."
								: "Marque cada série e acompanhe suas refeições, hidratação e sono no mesmo lugar."}
						</p>
						{screen === "recover" ? (
							<>
								<label>
									Código de recuperação
									<input
										type="password"
										autoComplete="off"
										value={code}
										onChange={(event) => setCode(event.target.value)}
									/>
								</label>
								<button
									type="button"
									className="primary"
									disabled={busy || !code.trim()}
									onClick={() => perform("recover")}
								>
									Criar nova chave de acesso
								</button>
							</>
						) : (
							<>
								{published && (
									<>
										<Privacy />
										<label className="consent">
											<input
												type="checkbox"
												checked={consent}
												onChange={(e) => setConsent(e.target.checked)}
											/>
											Sou maior de 18 anos e autorizo o armazenamento dos meus
											dados de rotina e saúde para acompanhar meu progresso.
										</label>
									</>
								)}
								<button
									type="button"
									className="primary"
									disabled={busy || (published && !consent)}
									onClick={() => perform("register")}
								>
									Criar conta gratuita{" "}
									<ArrowRight size={19} aria-hidden="true" />
								</button>
								<button
									type="button"
									className="secondary"
									disabled={busy}
									onClick={() => perform("login")}
								>
									<KeyRound size={18} />
									Entrar com chave de acesso
								</button>
							</>
						)}
						<button
							type="button"
							className="text-button"
							disabled={busy}
							onClick={() => {
								setCode("");
								setError("");
								setScreen(screen === "recover" ? "welcome" : "recover");
							}}
						>
							{screen === "recover" ? "Voltar" : "Perdi minha chave"}
						</button>
						{error && <p role="alert">{error}</p>}
					</>
				)}
				<p className="fine-print">
					{published
						? "Lite gratuito. Use a chave de acesso do seu dispositivo para entrar."
						: "Teste local com dados fictícios. Os registros são removidos ao encerrar o servidor de teste."}
				</p>
			</section>
		</main>
	);
}
