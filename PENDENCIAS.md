# Pendências do Projeto

## Próximas Refatorações
- [x] Implementar formato de "acordeão" nos modais de conceitos e antes das identidades.
- [x] Revisar textos alternativos (alt) das imagens para melhorar acessibilidade.
- [x] Criar e configurar o favicon do site.
- [x] Adicionar legenda descritiva embaixo das imagens (agora vem do JSON).
- [x] Remover o `!important` do CSS da `.legenda-imagem` e ajustar a especificidade corretamente (dívida técnica).
- [x] Criar página institucional com informações da disciplina, grupo, professora e período.
- [x] Implementar acordeão na linha do tempo principal.
- [x] Adicionar suporte a imagens (campos `imagem`, `legenda`, `alt`) no `dados.json`.
- [x] Adicionar imagens ao `conceitos.json` (exemplo: guarda-chuva Bi+).
- [x] Expandir a sessão "Entenda os conceitos" (em andamento).

## Possibilidades Futuras
- [ ] Reorganizar as pastas de imagens: mover as imagens do "Antes das identidades" (que estão soltas em `img/`) para uma pasta própria (`img/antes-identidades/`) e atualizar os caminhos no `antes-identidades.json`.
- [ ] Ferramenta de ordenação para "dados.jason", "conceitos.json" e "antes-identidades.json".
- [ ] Avaliar a inclusão da ferramenta didática "The Genderbread Person" (Biscoito de Gengibre) como uma seção interativa ou página separada sobre identidade de gênero, expressão e atração.
- [ ] Implementar um "Modo de Alto Contraste" (acessibilidade) para os modos claro e escuro, seguindo as diretrizes WCAG.
- [ ] Revisar todo o `style.css` para garantir que o contraste de cores e a legibilidade atendam aos padrões de acessibilidade visual (além do modo claro/escuro atual).
