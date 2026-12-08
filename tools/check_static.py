#!/usr/bin/env python3
"""
Verifica se index.html existe e valida conformidade estática:
Garante que index.html NÃO referencia dependências externas HTTP/HTTPS em tags de script, css/link ou img.
"""

import re
import sys
from pathlib import Path

EXTERNAL_ATTR_RE = re.compile(
    r'<(?:script|link|img)[^>]*(?:src|href)=["\'](https?://[^"\']+)["\']',
    re.IGNORECASE
)

def main():
    repo_root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    index_file = repo_root / "index.html"

    print(f"Verificando conformidade estática em: {index_file}")

    if not index_file.exists():
        print("AVISO: index.html ainda não existe na raiz (será fornecido/gerado pelos responsáveis de frontend).")
        # Não falha se o arquivo ainda não existir, mas avisa
        sys.exit(0)

    content = index_file.read_text(encoding="utf-8", errors="replace")
    matches = EXTERNAL_ATTR_RE.findall(content)

    if matches:
        print(f"ERRO: Foram encontradas referências HTTP(S) externas em index.html ({len(matches)} encontradas):")
        for m in matches:
            print(f"  - {m}")
        print("Todas as dependências (scripts, fontes, estilos, imagens) devem ser locais para autocontenção.")
        sys.exit(1)

    print("SUCESSO: index.html está em conformidade (nenhum recurso externo http(s) em scripts/estilos/imagens).")
    sys.exit(0)

if __name__ == "__main__":
    main()
