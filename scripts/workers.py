"""Build or publish only the approved Spartan Workers deployment. No stored secrets."""
import http.client
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
WORKER = "spartan"
HOST = "spartan.mavik-ai-solutions.workers.dev"
DATABASE = "spartan-lite-prod"


def require(ok, message):
    if not ok:
        raise SystemExit(message)


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def main(action):
    require(action in ("dry-run", "migrate", "publish"), "Use dry-run, migrate ou publish")
    build = git("rev-parse", "--short=12", "HEAD")
    env = dict(os.environ, WRANGLER_SEND_METRICS="false", WRANGLER_LOG="error")
    database_id = "00000000-0000-0000-0000-000000000003"
    if action != "dry-run":
        require(git("branch", "--show-current") == "main" and not git("status", "--porcelain")
                and git("rev-parse", "HEAD") == git("rev-parse", "origin/main"), "Exige main integrada e limpa")
        subprocess.run([sys.executable, Path.home()/".mavik/scripts/conferir-destino-deploy.py", ROOT, "producao"], check=True)
        token = subprocess.check_output(["/usr/bin/security","find-generic-password","-s",
                                        "cloudflare-mavikai-dns","-w"], text=True).strip()

        def read(path):
            conn = http.client.HTTPSConnection("api.cloudflare.com", timeout=25)
            try:
                conn.request("GET", "/client/v4/"+path, headers={"Authorization":"Bearer "+token})
                result = json.loads(conn.getresponse().read())
                require(result.get("success"), "Consulta de destino recusada")
                return result["result"]
            finally:
                conn.close()

        account = read("zones?name=mavikai.com.br")[0]["account"]["id"]
        prefix = "accounts/"+account+"/"
        require(WORKER+"."+read(prefix+"workers/subdomain")["subdomain"]+".workers.dev" == HOST, "Destino divergente")
        require(not any("worker" in str(i.get("rate_plan")).lower() for i in read(prefix+"subscriptions")), "Verifique o plano de Workers")
        dbs = [d for d in read(prefix+"d1/database") if d["name"] == DATABASE]
        require(len(dbs) == 1, "Banco de produção não identificado")
        database_id = dbs[0]["uuid"]
        require(read(prefix+"d1/database/"+database_id+"/time_travel/bookmark"), "Backup indisponível")
        env.update(CLOUDFLARE_ACCOUNT_ID=account, CLOUDFLARE_API_TOKEN=token)
        if action == "publish":
            require(all(s["id"] != WORKER for s in read(prefix+"workers/scripts")),
                    "Primeira publicação apenas. Verifique o Worker existente antes de atualizar.")
    cfg = {
        "name": WORKER, "main": str(ROOT/"worker/hosted.ts"),
        "compatibility_date":"2026-01-01", "compatibility_flags":["nodejs_compat"],
        "workers_dev":True, "preview_urls":False,
        "assets":{"directory":str(ROOT/"dist/client"),"not_found_handling":"single-page-application",
                  "run_worker_first":["/api/*"]},
        "vars":{"APP_ORIGIN":"https://"+HOST, "BUILD_ID":build},
        "d1_databases":[{"binding":"DB","database_name":DATABASE,"database_id":database_id,
                         "migrations_dir":str(ROOT/"migrations")}],
    }
    with tempfile.TemporaryDirectory() as folder:
        config = Path(folder)/"wrangler.json"
        config.write_text(json.dumps(cfg))
        def run(*args):
            result = subprocess.run([ROOT/"node_modules/.bin/wrangler",*args,"--config",config],
                                    stdin=subprocess.DEVNULL, capture_output=True, text=True, env=env)
            if result.returncode:
                codes = re.findall(r'code: (\d+)',result.stderr+result.stdout)
                raise SystemExit("Wrangler falhou em "+args[0]+" (códigos "+str(codes)+")")
            sizes = re.findall(r'(?:Total Upload|gzip): [0-9.]+ [a-zA-Z]+', result.stdout)
            print("Wrangler OK", args[0], *sizes)
        if action != "dry-run":
            run("d1","migrations","apply","DB","--remote")
        if action != "migrate":
            if action == "publish":
                subprocess.run(["npm","run","build"],check=True,env=dict(os.environ,BUILD_ID=build))
            run("deploy", *(["--dry-run"] if action == "dry-run" else []))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv)==2 else "")
