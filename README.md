# Mini Viewer MVP

Visualizador web (100% client-side) para inspeção de jurisprudência com foco em:

- HTML de inteiro teor em Base64 (`inteiro_teor_html_base64`, `html_base64`, `base64_html`)
- `link_pdf` no formato `data:text/html;base64,...`
- ementa e metadados processuais com campos heterogêneos entre tribunais

O projeto foi pensado como MVP para validar ingestão, navegação e inspeção rápida de registros jurídicos.

## Funcionalidades atuais

- carregamento por URL (`fetch`) e por arquivo local (`.json`, `.jsonl`, `.txt`)
- normalização de campos comuns (tribunal, processo, relator, órgão, classe, data, ementa)
- filtro textual por múltiplos metadados
- lista lateral com seleção de registros
- abas de visualização:
  - Webview (render do HTML decodificado em `iframe`)
  - Ementa
  - HTML decodificado
  - Base64 bruto
  - JSON bruto do registro original

## Estrutura do projeto

```text
mini_viewer_mvp/
  index.html
  styles.css
  app.js
  demo_records.json
  sample_100_com_base64_todos_anos.json
```

## Formatos de entrada aceitos

### JSON

- array na raiz
- objeto com lista em uma das chaves:
  - `itens`
  - `items`
  - `records`
  - `data`
  - `resultados`

### JSONL

- 1 JSON por linha (linhas vazias são ignoradas)

### Campos reconhecidos automaticamente

- Base64/HTML:
  - `inteiro_teor_html_base64`
  - `html_base64`
  - `base64_html`
  - `link_pdf` no formato `data:text/html;base64,...`
- Ementa:
  - `texto_ementa`
  - `ementa`
  - `resumo`
  - `texto`
- Processo:
  - `processo_id`
  - `numero_processo`
  - `num_processo`
  - `processo`
  - `cnj`
  - `id_processo`

## Como executar localmente

1. No diretório do projeto, suba um servidor estático:

```bash
python -m http.server 8765
```

2. Abra no navegador:

```text
http://localhost:8765/
```

3. O carregamento padrão usa `./demo_records.json`.

## Observações técnicas

- Projeto sem dependências e sem build step (HTML/CSS/JS puro).
- O viewer é focado em análise local/manual, não em produção multiusuário.
- O HTML decodificado é injetado no `iframe` via `srcdoc`; para dados não confiáveis, tratar segurança antes de uso em ambiente produtivo.

## Limitações conhecidas

- URL remota hoje assume resposta JSON (JSONL por URL ainda não está implementado).
- Não há paginação/virtualização da lista para bases muito grandes.
- Não há suite de testes automatizados neste MVP.

## Roadmap

Backlog priorizado em [`TODO.md`](./TODO.md).
