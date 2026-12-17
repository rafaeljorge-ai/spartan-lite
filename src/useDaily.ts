import { useCallback, useEffect, useState } from "react";

type Row = { day: string; kind: string; item: string; value: number };
const today = () => {
	const date = new Date();
	return [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, "0"),
		String(date.getDate()).padStart(2, "0"),
	].join("-");
};
export function useDaily(hosted: boolean) {
	const [rows, setRows] = useState<Row[]>([]);
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(hosted);
	const [day, setDay] = useState(today);
	const refresh = useCallback(async () => {
		const response = await fetch("/api/daily", {
			credentials: "same-origin",
			cache: "no-store",
		});
		if (!response.ok) throw new Error("load");
		const data = (await response.json()) as { records: Row[] };
		setRows(data.records);
	}, []);
	useEffect(() => {
		if (!hosted) return;
		let active = true;
		setBusy(true);
		refresh()
			.catch(() => {
				if (active) setError("Não foi possível carregar seus registros.");
			})
			.finally(() => {
				if (active) setBusy(false);
			});
		const timer = setInterval(() => setDay(today()), 30000);
		return () => {
			active = false;
			clearInterval(timer);
		};
	}, [hosted, refresh]);
	async function write(kind: string, item: string, value: number) {
		setBusy(true);
		setError("");
		try {
			const response = await fetch("/api/daily", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ day, kind, item, value }),
			});
			if (!response.ok) throw new Error("save");
			await refresh();
		} catch {
			setError(
				"Não foi possível confirmar o registro. Recarregue antes de tentar novamente.",
			);
		} finally {
			setBusy(false);
		}
	}
	async function erase() {
		setBusy(true);
		try {
			const response = await fetch("/api/daily", {
				method: "DELETE",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ confirmation: "EXCLUIR" }),
			});
			if (!response.ok) throw new Error("delete");
			await refresh();
		} catch {
			setError("Não foi possível excluir seus registros.");
		} finally {
			setBusy(false);
		}
	}
	const current = rows.filter((row) => row.day === day);
	return { rows, current, busy, error, write, erase };
}
