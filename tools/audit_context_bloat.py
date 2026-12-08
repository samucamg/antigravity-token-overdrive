#!/usr/bin/env python3
"""
Audita o inchaço de contexto em um diretório de projeto.

Detecta arquivos de configuração (GEMINI.md, CLAUDE.md, AGENTS.md, .geminiignore,
mcp_config*.json, pastas/arquivos de regras) e servidores MCP declarados.
Calcula contagem de arquivos, bytes totais e estimativa de tokens (bytes / 4).
"""

import argparse
import fnmatch
import json
import os
import re
import sys
from pathlib import Path

FIXED_DISCLAIMER = "Um arquivo configurado não prova que foi enviado ao modelo."
ESTIMATION_EXPLANATION = "Estimativa baseada na heurística padrão de 1 token a cada ~4 bytes (UTF-8). O valor real varia com o tokenizer do modelo."

CONFIG_PATTERNS = [
    "GEMINI.md",
    "CLAUDE.md",
    "AGENTS.md",
    ".geminiignore",
    "mcp_config*.json",
]

SECRET_PATTERNS = [
    r"(?i)(api[-_]?key|secret|password|token|bearer|auth|credential)",
]

def mask_secret(value: str) -> str:
    """Mascara valores sensíveis mantendo no máximo prefixo curto se existir."""
    if not isinstance(value, str):
        return "***"
    if len(value) <= 8:
        return "***"
    return f"{value[:3]}...***"

def is_secret_key(key: str) -> bool:
    for pat in SECRET_PATTERNS:
        if re.search(pat, key):
            return True
    return False

def mask_dict_secrets(obj):
    """Percorre recursivamente mascarando valores cujas chaves pareçam segredos."""
    if isinstance(obj, dict):
        masked = {}
        for k, v in obj.items():
            if is_secret_key(str(k)):
                if isinstance(v, str):
                    masked[k] = mask_secret(v)
                elif isinstance(v, (int, float, bool)):
                    masked[k] = "***"
                else:
                    masked[k] = mask_dict_secrets(v)
            else:
                masked[k] = mask_dict_secrets(v)
        return masked
    elif isinstance(obj, list):
        return [mask_dict_secrets(elem) for elem in obj]
    return obj

def audit_directory(target_dir: str) -> dict:
    target_path = Path(target_dir).resolve()
    if not target_path.exists():
        raise FileNotFoundError(f"Diretório não encontrado: {target_dir}")

    total_files = 0
    total_bytes = 0
    declared_config_files = []
    mcp_servers_declared = {}

    # Percorre o diretório
    for root, dirs, files in os.walk(target_path):
        rel_root = os.path.relpath(root, target_path)
        # Normaliza caminho relativo para formato com barras normais
        norm_rel_root = "" if rel_root == "." else rel_root.replace("\\", "/")

        # Checa se é pasta de regras (ex: .rules ou rules)
        is_rules_dir = norm_rel_root.startswith(".rules") or norm_rel_root.startswith("rules")

        for f in files:
            full_path = Path(root) / f
            try:
                stat = full_path.stat()
                file_size = stat.st_size
            except OSError:
                file_size = 0

            total_files += 1
            total_bytes += file_size

            rel_file_path = f if norm_rel_root == "" else f"{norm_rel_root}/{f}"

            # Checagem de arquivo de configuração
            is_config = False
            for pat in CONFIG_PATTERNS:
                if fnmatch.fnmatch(f, pat):
                    is_config = True
                    break

            if is_config or is_rules_dir:
                declared_config_files.append({
                    "path": rel_file_path,
                    "bytes": file_size,
                    "estimated_tokens": round(file_size / 4)
                })

            # Checagem de mcp_config*.json
            if fnmatch.fnmatch(f, "mcp_config*.json"):
                try:
                    with open(full_path, "r", encoding="utf-8") as mcp_f:
                        data = json.load(mcp_f)
                    servers = data.get("mcpServers", {})
                    for srv_name, srv_def in servers.items():
                        clean_def = mask_dict_secrets(srv_def)
                        mcp_servers_declared[srv_name] = {
                            "source_file": rel_file_path,
                            "command": clean_def.get("command", ""),
                            "args": clean_def.get("args", []),
                            "env_keys": list(clean_def.get("env", {}).keys()),
                            "masked_env": clean_def.get("env", {})
                        }
                except Exception as e:
                    mcp_servers_declared[f"error_parsing_{f}"] = {
                        "source_file": rel_file_path,
                        "error": str(e)
                    }

    # Ordena lista para estabilidade determinística
    declared_config_files.sort(key=lambda x: x["path"])

    estimated_tokens = round(total_bytes / 4)

    return {
        "target_directory": str(target_path).replace("\\", "/"),
        "total_files": total_files,
        "total_bytes": total_bytes,
        "estimated_tokens": estimated_tokens,
        "token_estimation_rule": "bytes / 4",
        "token_estimation_explanation": ESTIMATION_EXPLANATION,
        "disclaimer": FIXED_DISCLAIMER,
        "declared_config_files": declared_config_files,
        "mcp_servers_declared": mcp_servers_declared
    }

def print_text_report(report: dict):
    print("=" * 60)
    print("AUDITORIA DE INCHAÇO DE CONTEXTO")
    print("=" * 60)
    print(f"Diretório auditado : {report['target_directory']}")
    print(f"Total de arquivos   : {report['total_files']}")
    print(f"Total de bytes      : {report['total_bytes']} bytes")
    print(f"Estimativa de tokens: {report['estimated_tokens']} tokens ({report['token_estimation_rule']})")
    print(f"Nota da estimativa  : {report['token_estimation_explanation']}")
    print(f"Aviso importante    : {report['disclaimer']}")
    print("-" * 60)
    print(f"Arquivos de configuração declarados ({len(report['declared_config_files'])}):")
    for cf in report["declared_config_files"]:
        print(f"  - {cf['path']} ({cf['bytes']} bytes, ~{cf['estimated_tokens']} tokens)")
    print("-" * 60)
    print(f"Servidores MCP declarados ({len(report['mcp_servers_declared'])}):")
    for srv, details in report["mcp_servers_declared"].items():
        cmd = details.get("command", "")
        src = details.get("source_file", "")
        envs = ", ".join(details.get("env_keys", [])) or "nenhuma"
        print(f"  - {srv} (origem: {src}) | comando: {cmd} | vars de ambiente: [{envs}]")
    print("=" * 60)

def main():
    parser = argparse.ArgumentParser(description="Auditoria de inchaço de contexto e arquivos de configuração.")
    parser.add_argument("target", nargs="?", default=".", help="Diretório a ser auditado (padrão: diretório atual)")
    parser.add_argument("--json", action="store_true", dest="as_json", help="Retorna a saída formatada em JSON")
    args = parser.parse_args()

    try:
        report = audit_directory(args.target)
    except Exception as e:
        sys.stderr.write(f"Erro ao auditar diretório: {e}\n")
        sys.exit(1)

    if args.as_json:
        print(json.dumps(report, indent=2, ensure_ascii=False))
    else:
        print_text_report(report)

if __name__ == "__main__":
    main()
