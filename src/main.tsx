import React from "react";
import ReactDOM from "react-dom/client";
import { lazy, Suspense } from "react";
import { published } from "./Privacy";
import App from "./App";
import "./styles.css";

const Lite = lazy(() => import("./Lite"));
const root = document.getElementById("root");
if (!root) throw new Error("Elemento raiz ausente");
ReactDOM.createRoot(root).render(
	<React.StrictMode>
		{published || location.pathname === "/lite" ? (
			<Suspense fallback="Carregando…">
				<Lite />
			</Suspense>
		) : (
			<App />
		)}
	</React.StrictMode>,
);
