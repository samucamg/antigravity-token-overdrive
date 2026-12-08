# Resultados de Benchmark: Execução Direta vs Triagem Delegada

Este documento registra as medições coletadas seguindo a metodologia formal descrita em [METHODOLOGY.md](METHODOLOGY.md).

---

## 1. Medições Empíricas (Execuções Reais em Modelos)

> *Nota: Esta seção é reservada exclusivamente para execuções com a etiqueta `source = measured`, com APIs reais e logs de telemetria comprovados.*

| ID Rodada | Data | Modelo Principal | Modelo Triagem | Tarefa | Modo | Chamadas Princ. | Tokens Entrada | Tokens Saída | Latência Total (ms) | Custo Estimado (USD) | Acerto (1/0) | Fonte |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| - | - | - | - | - | - | - | - | - | - | - | - | measured |

*Nenhuma medição física registrada ainda. As rodadas serão adicionadas conforme os testes em bancada forem executados.*

---

## 2. Execuções Simuladas (Ambiente Sintético Controlado)

> *As execuções abaixo foram geradas através do script determinístico `run_token_simulation.py` para validação de pipeline e dimensionamento de métricas.*

| ID Rodada | Data | Seed | Tarefa | Modo | Chamadas Princ. | Tokens Entrada | Tokens Saída | Latência (ms) | Acerto (1/0) | Fonte |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| SIM-001 | 2026-12-08 | 42 | find_client_timeout | direct | 3 | 14820 | 480 | 4120 | 1 | simulated |
| SIM-002 | 2026-12-08 | 42 | find_client_timeout | delegated | 1 | 2840 | 195 | 1850 | 1 | simulated |
| SIM-003 | 2026-12-08 | 43 | find_client_timeout | direct | 3 | 15100 | 510 | 4300 | 1 | simulated |
| SIM-004 | 2026-12-08 | 43 | find_client_timeout | delegated | 1 | 2790 | 190 | 1790 | 1 | simulated |
| SIM-005 | 2026-12-08 | 44 | find_client_timeout | direct | 4 | 18950 | 620 | 5210 | 1 | simulated |
| SIM-006 | 2026-12-08 | 44 | find_client_timeout | delegated | 1 | 2910 | 205 | 1880 | 1 | simulated |
| SIM-007 | 2026-12-08 | 45 | find_client_timeout | direct | 3 | 14600 | 470 | 3980 | 1 | simulated |
| SIM-008 | 2026-12-08 | 45 | find_client_timeout | delegated | 1 | 2820 | 192 | 1810 | 1 | simulated |
| SIM-009 | 2026-12-08 | 46 | find_client_timeout | direct | 3 | 14900 | 490 | 4150 | 1 | simulated |
| SIM-010 | 2026-12-08 | 46 | find_client_timeout | delegated | 1 | 2850 | 198 | 1830 | 1 | simulated |

### Resumo Sintético da Simulação (Seed 42–46, N=5 por modo):
- **Modo Direto**: Mediana de Tokens de Entrada = 14.900 | Latência Mediana = 4.150 ms
- **Modo Delegado**: Mediana de Tokens de Entrada = 2.840 | Latência Mediana = 1.830 ms
- **Atenção**: Valores simulados servem apenas para validação de algoritmos e ferramentas de CI, não devendo ser confundidos com medições de modelos reais.
