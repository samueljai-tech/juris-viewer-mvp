# TODO - Mini Viewer MVP

## P0 - Antes de abrir para uso mais amplo

- [ ] Adicionar `sandbox` no `iframe` para reduzir risco ao renderizar HTML não confiável.
- [ ] Melhorar extração de Base64 em `link_pdf` para suportar variantes (`charset`, outros MIME types).
- [ ] Implementar carregamento por URL com detecção de JSON vs JSONL.
- [ ] Tratar falhas de parse com mensagens mais acionáveis (ex.: linha quebrada no JSONL).

## P1 - Qualidade e robustez

- [ ] Criar testes unitários para `parsePayload`, `parseJsonl`, `normalizeRecord` e `extractBase64FromLinkPdf`.
- [ ] Separar lógica de parsing/normalização em módulo dedicado para facilitar manutenção.
- [ ] Adicionar validação defensiva para payloads muito grandes (limite opcional de tamanho).
- [ ] Incluir fallback para ambientes sem suporte pleno a `TextDecoder`.

## P2 - UX e produtividade

- [ ] Persistir último estado (URL, filtro, aba ativa) em `localStorage`.
- [ ] Adicionar indicadores de carregamento e progresso para arquivos grandes.
- [ ] Destacar termos do filtro na lista de registros.
- [ ] Permitir copiar conteúdo das abas com botão dedicado.

## P3 - Escala e performance

- [ ] Implementar virtualização da lista de registros.
- [ ] Avaliar decodificação sob demanda (somente quando aba Webview/HTML estiver ativa).
- [ ] Medir tempo de renderização e memória com bases acima de 10k registros.

## P4 - Entrega e governança

- [ ] Criar `LICENSE` e definir política de distribuição.
- [ ] Adicionar `CONTRIBUTING.md` com padrão de commits e fluxo de PR.
- [ ] Configurar CI mínima para lint/check/test.
- [ ] Publicar versão inicial (`v0.1.0`) com changelog.
