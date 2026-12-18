import { useRef, useState } from "react";
import type { Plan } from "../worker/plan";
export default function PlanEditor({
	plan,
	exercises,
	busy,
	save,
}: {
	plan: (Plan & { version: number }) | null;
	exercises: Plan["exercises"];
	busy: boolean;
	save: (p: Plan) => Promise<boolean>;
}) {
	const [error, setError] = useState("");
	const dialog = useRef<HTMLDialogElement>(null);
	const [draft, setDraft] = useState<Plan>({
		waterGoal: plan?.waterGoal ?? 2000,
		exercises,
	});
	return (
		<>
			<button
				type="button"
				className="secondary rt-edit-plan"
				onClick={() => {
					setError("");
					setDraft({ waterGoal: plan?.waterGoal ?? 2000, exercises });
					dialog.current?.showModal();
				}}
			>
				Editar plano
			</button>
			<dialog
				ref={dialog}
				className="rt-plan-dialog"
				aria-labelledby="plan-title"
			>
				<form
					onSubmit={async (e) => {
						e.preventDefault();
						setError("");
						if (await save(draft)) dialog.current?.close();
						else
							setError(
								"Não foi possível salvar. Feche este formulário e recarregue a página para conferir seu plano.",
							);
					}}
				>
					<h2 id="plan-title">Meu plano</h2>
					<p>
						Copie seu treino e sua meta de água. Cada exercício tem três séries.
						Salvar cria uma versão nova, com as séries por concluir. Seus
						registros anteriores são preservados.
					</p>
					{draft.exercises.map((ex, i) => (
						<fieldset key={ex.id} disabled={busy}>
							<legend>Exercício {i + 1}</legend>
							<label>
								Nome
								<input
									required
									maxLength={80}
									value={ex.name}
									onChange={(e) =>
										setDraft({
											...draft,
											exercises: draft.exercises.map((x, n) =>
												n === i ? { ...x, name: e.target.value } : x,
											),
										})
									}
								/>
							</label>
							<label>
								Repetições e carga
								<input
									required
									maxLength={120}
									value={ex.detail}
									onChange={(e) =>
										setDraft({
											...draft,
											exercises: draft.exercises.map((x, n) =>
												n === i ? { ...x, detail: e.target.value } : x,
											),
										})
									}
								/>
							</label>
						</fieldset>
					))}
					<label>
						Meta de água em ml
						<input
							required
							type="number"
							min={250}
							max={10000}
							step={50}
							disabled={busy}
							value={draft.waterGoal}
							onChange={(e) =>
								setDraft({ ...draft, waterGoal: Number(e.target.value) })
							}
						/>
					</label>
					{error && <p role="alert">{error}</p>}
					<div className="rt-plan-actions">
						<button
							type="button"
							className="secondary"
							disabled={busy}
							onClick={() => dialog.current?.close()}
						>
							Cancelar
						</button>
						<button type="submit" className="primary" disabled={busy}>
							Salvar nova versão
						</button>
					</div>
				</form>
			</dialog>
		</>
	);
}
