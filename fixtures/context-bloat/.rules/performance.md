# Regra de Performance: Limite de Chamadas Externas

Evite loops de requisições HTTP em massa sem controle de concorrência.
Limite requisições paralelas a no máximo 5 workers concorrentes.
