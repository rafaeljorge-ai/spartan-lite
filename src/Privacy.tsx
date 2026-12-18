export const published =
	location.origin === "https://spartan.mavik-ai-solutions.workers.dev";
export function Privacy() {
	return (
		<details className="privacy">
			<summary>Privacidade e uso do Lite</summary>
			<p>
				A Mavik.ai Solutions usa sua chave pública para autenticar a conta e
				guarda os planos e registros que você inserir, incluindo treino,
				refeições, água e sono. A biometria fica no dispositivo. O Lite não
				envia sua rotina a modelos de IA.
			</p>
			<p>
				Os registros ficam na Cloudflare até você apagá-los. O processamento
				pode ocorrer fora do Brasil. A sessão dura até sete dias. Usamos
				identificadores temporários derivados do IP para limitar tentativas de
				acesso.
			</p>
			<p>
				Use “Seus registros” para exportar ou apagar a rotina. Para retirar a
				autorização e excluir também a conta, use Configurações. Cópias de
				recuperação do D1 podem persistir por até sete dias no plano gratuito.
				Remova a chave salva no dispositivo separadamente.
			</p>
			<p>
				Para adultos. Exemplos de treino não substituem acompanhamento
				profissional. Contato: suporte@mavikai.com.br
			</p>
		</details>
	);
}
