#!/usr/bin/env python3
"""
Verifica links internos relativos em arquivos Markdown (.md) e HTML (.html)
do repositório, garantindo que nenhum link relativo aponte para arquivo inexistente.
Não realiza requisições de rede.
"""

import os
import re
import sys
from pathlib import Path

# Expressão regular para links em Markdown: [texto](caminho)
MD_LINK_RE = re.compile(r'\[([^\]]+)\]\(([^)]+)\)')
# Expressão regular para links em HTML: href="caminho"
HTML_HREF_RE = re.compile(r'href=["\']([^"\']+)["\']')

def is_external_or_special(link: str) -> bool:
    link = link.strip()
    if link.startswith(("http://", "https://", "mailto:", "tel:", "javascript:", "#", "data:")):
        return True
    return False

def check_file(file_path: Path, repo_root: Path) -> list:
    errors = []
    text = file_path.read_text(encoding="utf-8", errors="replace")

    links = []
    if file_path.suffix.lower() == ".md":
        for match in MD_LINK_RE.finditer(text):
            links.append(match.group(2))
    elif file_path.suffix.lower() == ".html":
        for match in HTML_HREF_RE.finditer(text):
            links.append(match.group(1))

    for raw_link in links:
        link = raw_link.strip().split("#")[0].split("?")[0]
        if not link or is_external_or_special(raw_link):
            continue

        if link.startswith("/"):
            # Relativo à raiz do repo
            target = repo_root / link.lstrip("/")
        else:
            # Relativo ao arquivo atual
            target = file_path.parent / link

        if not target.exists():
            errors.append(f"{file_path.relative_to(repo_root)}: link quebrado -> '{raw_link}' (esperado em: {target})")

    return errors

def main():
    repo_root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    print(f"Checando links internos em: {repo_root}")

    all_errors = []
    for root, dirs, files in os.walk(repo_root):
        if any(ignored in root for ignored in [".git", "node_modules", ".venv", "__pycache__"]):
            continue
        for f in files:
            if f.endswith((".md", ".html")):
                f_path = Path(root) / f
                errs = check_file(f_path, repo_root)
                all_errors.extend(errs)

    if all_errors:
        print(f"Encontrados {len(all_errors)} links quebrados:")
        for e in all_errors:
            print(f"  - {e}")
        sys.exit(1)
    else:
        print("Todos os links internos foram verificados com sucesso (0 erros)!")
        sys.exit(0)

if __name__ == "__main__":
    main()
