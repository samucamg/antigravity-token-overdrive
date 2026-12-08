#!/usr/bin/env python3
"""
Avalia uma resposta proposta contra a resposta esperada em EXPECTED_ANSWER.json.

Verifica conformidade estrita de:
- Caminho do arquivo (normalizado)
- Número da linha
- Conteúdo/declaração de valor
- Distinção de escopo (ex.: cliente vs servidor)
"""

import argparse
import json
import sys
from pathlib import Path

def score_candidate(expected: dict, candidate: dict) -> dict:
    # Normaliza caminhos
    exp_path = expected.get("path", "").replace("\\", "/").strip().lower()
    cand_path = candidate.get("path", "").replace("\\", "/").strip().lower()

    path_match = (exp_path == cand_path)

    # Linha exata ou tolerância configurada
    exp_line = expected.get("line")
    cand_line = candidate.get("line")
    line_match = (exp_line == cand_line)

    # Valor correto
    exp_val = str(expected.get("value", "")).strip()
    cand_val = str(candidate.get("value", "")).strip()
    value_match = (exp_val == cand_val or str(expected.get("numeric_value", "")) in cand_val)

    # Escopo (ex: client)
    exp_scope = expected.get("scope", "client").lower()
    cand_scope = candidate.get("scope", "").lower()
    scope_match = (exp_scope == cand_scope) if cand_scope else True

    score = 1.0 if (path_match and line_match and value_match and scope_match) else 0.0

    return {
        "score": score,
        "is_correct": bool(score == 1.0),
        "checks": {
            "path_match": path_match,
            "expected_path": exp_path,
            "candidate_path": cand_path,
            "line_match": line_match,
            "expected_line": exp_line,
            "candidate_line": cand_line,
            "value_match": value_match,
            "expected_value": exp_val,
            "candidate_value": cand_val,
            "scope_match": scope_match
        }
    }

def main():
    parser = argparse.ArgumentParser(description="Verifica resposta de IA contra EXPECTED_ANSWER.json")
    parser.add_argument("--expected", default="fixtures/demo-project/EXPECTED_ANSWER.json", help="Caminho do EXPECTED_ANSWER.json")
    parser.add_argument("--candidate", required=True, help="Arquivo JSON contendo a resposta candidata {path, line, value, scope}")
    parser.add_argument("--json", action="store_true", help="Formato de saída em JSON")
    args = parser.parse_args()

    exp_file = Path(args.expected).resolve()
    cand_file = Path(args.candidate).resolve()

    if not exp_file.exists():
        sys.stderr.write(f"Arquivo de resposta esperada não encontrado: {exp_file}\n")
        sys.exit(1)
    if not cand_file.exists():
        sys.stderr.write(f"Arquivo candidato não encontrado: {cand_file}\n")
        sys.exit(1)

    with open(exp_file, "r", encoding="utf-8") as f:
        expected = json.load(f)

    with open(cand_file, "r", encoding="utf-8") as f:
        candidate = json.load(f)

    result = score_candidate(expected, candidate)

    if args.json:
        print(json.dumps(result, indent=2, ensure_ascii=False))
    else:
        status = "ACERTOU (1.0)" if result["is_correct"] else "ERROU (0.0)"
        print("=" * 50)
        print(f"Resultado da Avaliação: {status}")
        print(f"Caminho correto: {result['checks']['path_match']} ({result['checks']['candidate_path']})")
        print(f"Linha correta   : {result['checks']['line_match']} ({result['checks']['candidate_line']})")
        print(f"Valor correto   : {result['checks']['value_match']} ({result['checks']['candidate_value']})")
        print(f"Escopo correto  : {result['checks']['scope_match']}")
        print("=" * 50)

    sys.exit(0 if result["is_correct"] else 2)

if __name__ == "__main__":
    main()
