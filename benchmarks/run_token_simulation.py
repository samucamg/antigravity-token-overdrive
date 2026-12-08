#!/usr/bin/env python3
"""
Simulação determinística de consumo de tokens e latência (Ambiente Sintético).

Gera execuções rotuladas como 'simulated' variando sementes determinísticas.
Saída sempre rotulada com prefixo [SIMULATED].
"""

import argparse
import csv
import random
import sys
from pathlib import Path

def run_simulation(seed: int, num_pairs: int, output_csv: str = None) -> list:
    random.seed(seed)
    results = []

    print(f"[SIMULATED] Iniciando simulação determinística com seed={seed}, pares={num_pairs}")

    for i in range(1, num_pairs + 1):
        run_id_dir = f"SIM-DIR-{i:03d}"
        run_id_del = f"SIM-DEL-{i:03d}"

        # Execução direta: Modelo principal faz buscas amplas e leituras sucessivas
        direct_calls = random.randint(3, 5)
        direct_input_tokens = direct_calls * random.randint(3500, 5000)
        direct_output_tokens = direct_calls * random.randint(110, 160)
        direct_latency_ms = random.randint(3800, 5800)
        direct_accuracy = 1 if random.random() > 0.05 else 0

        results.append({
            "run_id": run_id_dir,
            "seed": seed,
            "mode": "direct",
            "task": "find_client_timeout",
            "model_calls": direct_calls,
            "input_tokens": direct_input_tokens,
            "output_tokens": direct_output_tokens,
            "total_latency_ms": direct_latency_ms,
            "accuracy": direct_accuracy,
            "source": "simulated"
        })

        # Execução delegada: Localização rápida prévia, apenas 1 chamada final ao principal
        delegated_calls = 1
        delegated_input_tokens = random.randint(2500, 3200)
        delegated_output_tokens = random.randint(180, 230)
        delegated_latency_ms = random.randint(1600, 2200)
        delegated_accuracy = 1 if random.random() > 0.02 else 0

        results.append({
            "run_id": run_id_del,
            "seed": seed,
            "mode": "delegated",
            "task": "find_client_timeout",
            "model_calls": delegated_calls,
            "input_tokens": delegated_input_tokens,
            "output_tokens": delegated_output_tokens,
            "total_latency_ms": delegated_latency_ms,
            "accuracy": delegated_accuracy,
            "source": "simulated"
        })

    if output_csv:
        csv_path = Path(output_csv).resolve()
        fieldnames = [
            "run_id", "seed", "mode", "task", "model_calls",
            "input_tokens", "output_tokens", "total_latency_ms",
            "accuracy", "source"
        ]
        with open(csv_path, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fieldnames)
            writer.writeheader()
            for r in results:
                writer.writerow(r)
        print(f"[SIMULATED] Arquivo CSV gerado em: {csv_path}")

    return results

def main():
    parser = argparse.ArgumentParser(description="Simulação determinística de consumo de tokens (Sintético).")
    parser.add_argument("--seed", type=int, default=42, help="Semente determinística para reprodução (padrão: 42)")
    parser.add_argument("--pairs", type=int, default=5, help="Quantidade de pares direto/delegado a simular (padrão: 5)")
    parser.add_argument("--output", type=str, default="benchmarks/sample_runs.csv", help="Caminho para arquivo CSV de saída")
    args = parser.parse_args()

    results = run_simulation(seed=args.seed, num_pairs=args.pairs, output_csv=args.output)
    print(f"[SIMULATED] Total de rodadas simuladas geradas: {len(results)}")
    for r in results[:4]:
        print(f"  [SIMULATED] {r['run_id']} | modo: {r['mode']} | chamadas: {r['model_calls']} | in_tokens: {r['input_tokens']} | latência: {r['total_latency_ms']}ms | fonte: {r['source']}")
    if len(results) > 4:
        print("  [SIMULATED] ... (demais rodadas salvas no arquivo)")

if __name__ == "__main__":
    main()
