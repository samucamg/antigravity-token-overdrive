# Diretrizes Gerais do Projeto Demo Bloat

Este arquivo simula diretrizes globais extensas que são lidas automaticamente pelo agente.

## Instruções de Código
- Sempre mantenha tipagem estática quando possível.
- Documente todas as funções públicas com docstrings em conformidade com PEP 257.
- Utilize logging estruturado em JSON para serviços de produção.
- Monitore métricas de latência P95 e P99 em todas as rotas externas.

## Arquitetura
O sistema é composto por serviços modulares que consomem APIs parceiras com autenticação Bearer.
Nunca versione credenciais em repositórios públicos.
