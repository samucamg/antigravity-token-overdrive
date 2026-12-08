#!/usr/bin/env python3
"""
Compara dois outputs JSON (produzidos pelo Python e PowerShell) para garantir que sejam idênticos.
Trata pequenos detalhes de serialização (int vs float exatos como 455 vs 455.0, ordenação de chaves e listas de dicts por chave path).
"""

import json
import sys
from pathlib import Path

def deep_normalize(obj):
    if isinstance(obj, dict):
        return {k: deep_normalize(v) for k, v in sorted(obj.items())}
    elif isinstance(obj, list):
        normalized_list = [deep_normalize(elem) for elem in obj]
        if all(isinstance(x, dict) and "path" in x for x in normalized_list):
            return sorted(normalized_list, key=lambda x: x["path"])
        return normalized_list
    elif isinstance(obj, float) and obj.is_integer():
        return int(obj)
    return obj

def main():
    if len(sys.argv) < 3:
        print("Uso: python compare_cli.py <json_path_1> <json_path_2>")
        sys.exit(1)

    path1 = Path(sys.argv[1])
    path2 = Path(sys.argv[2])

    if not path1.exists() or not path2.exists():
        print(f"Erro: um dos arquivos não existe ({path1} ou {path2})")
        sys.exit(1)

    with open(path1, "r", encoding="utf-8") as f1:
        data1 = json.load(f1)

    with open(path2, "r", encoding="utf-8") as f2:
        data2 = json.load(f2)

    norm1 = deep_normalize(data1)
    norm2 = deep_normalize(data2)

    str1 = json.dumps(norm1, sort_keys=True, ensure_ascii=False)
    str2 = json.dumps(norm2, sort_keys=True, ensure_ascii=False)

    if str1 == str2:
        print("SUCESSO: Os outputs JSON dos CLIs Python e PowerShell são IDÊNTICOS!")
        sys.exit(0)
    else:
        print("FALHA: Os outputs JSON diferem entre Python e PowerShell.")
        print(f"Diff básico:\nJSON 1: {str1[:300]}...\nJSON 2: {str2[:300]}...")
        sys.exit(1)

if __name__ == "__main__":
    main()
