# Metodologia de Benchmarking: Execução Direta vs Triagem Delegada

Este documento define a metodologia rigorosa para mensuração empírica do consumo de tokens, latência e custo ao comparar duas abordagens de resolução de tarefas em repositórios de código:
1. **Execução Direta**: o modelo principal (ex.: Claude 3.5 Sonnet / Gemini Pro / GPT-4o) realiza tanto a varredura e leitura de arquivos quanto a tomada de decisão final.
2. **Triagem Delegada**: modelos rápidos/econômicos (ou ferramentas locais de busca indexada) localizam o ponto de interesse (arquivo e linha), e o modelo principal recebe apenas o trecho focalizado para decisão.

---

## 1. Princípios e Cuidados Metodológicos

- **Mesmo Commit e Estado Base**: Todos os testes comparativos devem ser executados sobre o exato mesmo commit de código (`HEAD`), sem alterações entre rodadas.
- **Pergunta e Critério Idênticos**: A mesma pergunta objetiva e o mesmo critério de validação binária (acerto/erro) devem ser aplicados.
- **Ordem Alternada**: Para mitigar efeitos de aquecimento de rede, conexões persistentes ou variações transitórias de latência das APIs, a ordem das execuções deve ser alternada (ex.: A-B-A-B-A-B).
- **Repetições e Amostragem**: Mínimo de $N \ge 10$ repetições para cada modalidade.
- **Tratamento de Falhas e Retrabalho**:
  - Respostas que indicarem arquivo ou linha errada são computadas como erro.
  - Se for permitida auto-correção, o retrabalho (tokens adicionais consumidos para corrigir) **deve ser somado** ao total da rodada.
- **Versão e Ambiente**: Registrar data, versão exata da biblioteca/CLI, versão do modelo (`model_id`) e sistema operacional.
- **Cache de Prompt**: Identificar explicitamente se o cache de prompt (`prompt_caching`) estava ativado ou desativado. Em provedores com cache, registrar tokens de escrita de cache, leitura de cache e tokens não cacheados separadamente.
- **Prioridade de Acerto**: Antes de qualquer métrica de economia, prioriza-se a acurácia de localização:
  1. Caminho correto do arquivo;
  2. Linha correta da configuração;
  3. Decisão técnica correta.

---

## 2. Métricas Coletadas

Para cada execução, as seguintes grandezas observáveis devem ser registradas:
1. `model_calls`: Quantidade de chamadas disparadas para o modelo principal.
2. `input_tokens`: Total de tokens de entrada observados via API.
3. `output_tokens`: Total de tokens de saída gerados.
4. `total_latency_ms`: Latência total ponta a ponta (tempo de relógio / wall-clock time).
5. `external_cost_usd`: Custo financeiro externo cobrado pela API (quando tabelado).
6. `accuracy_score`: 1 se acertou arquivo, linha e valor; 0 caso contrário.

### Estatística Descritiva:
- Nunca use apenas média simples quando houver outliers.
- Apresentar **amostra ($N$)**, **mediana** e **dispersão (desvio padrão e intervalo interquartil P25–P75)**.
- **Economia Relativa**: Qualquer percentual de economia só pode ser calculado sobre **grandeza diretamente medida**, com o denominador explicitamente declarado:
$$\text{Economia} = \frac{\text{Mediana}(\text{Tokens}_{\text{Direto}}) - \text{Mediana}(\text{Tokens}_{\text{Delegado}})}{\text{Mediana}(\text{Tokens}_{\text{Direto}})}$$

---

## 3. Esclarecimento Importante sobre Estimativas e Linguagem

- **Estimativa Pessoal**: Percentuais como "70–80% de economia" citados em discussões conceituais ou no roteiro do vídeo são **estimativas preliminares e empíricas do autor**, baseadas em cenários específicos de triagem de arquivos grandes.
- **Não são Resultados Científicos**: Expressões ou valores isolados como `+30%`, `+70%`, `47 minutos`, `180 ms` ou `"dia inteiro"` **NÃO** constituem resultados estatísticos universais nem garantias de ganho.
- Resultados válidos são exclusivamente aqueles documentados com medições completas na tabela de execuções com a devida amostragem.
