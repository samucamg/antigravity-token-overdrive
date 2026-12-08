# Regra de Segurança: Sanitização de Dados

Toda entrada recebida via webhook externo deve passar por sanitização antes de ser persistida.
Rejeite requisições cujo cabeçalho 'X-Signature' não confira com o HMAC-SHA256 calculado.
