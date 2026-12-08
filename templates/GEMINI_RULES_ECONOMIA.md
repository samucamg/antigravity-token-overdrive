# GEMINI_RULES_ECONOMIA.md

## Regras de Economia e Execução (Vídeo v5)
- **Ajudante invisível obrigatório**: Todo trabalho braçal, varredura de arquivos e triagem inicial devem ser delegados ao modelo leve (`flash-lite`).
- **`chave_toque` por tentativa de compra**: Garanta idempotência em nível de tentativa de compra, e nunca por clique de interface.
- **Limite prático de subagentes**: Evite chamadas excessivas ou desnecessárias de subagentes para micro-tarefas, poupando o contexto e a cota do coordenador.
- **Zero dados sensíveis**: Nunca inclua chaves de API, senhas, tokens ou dados pessoais em logs, relatórios ou arquivos de template.
- **Buscas direcionadas**: Utilize ferramentas leves de busca (`grep`/`ripgrep`) em vez de carregar árvores inteiras de diretórios.
