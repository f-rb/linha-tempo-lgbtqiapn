# Linha do Tempo LGBTQIAPN+ 🌈

Este é o produto final do trabalho de conclusão da disciplina de **História da Psicologia** (2026.2 - UVA Tijuca), ministrada pela professora Daniele Marçal Spada. 

O projeto é um microsite interativo focado em **Bissexualidades e Orientações Não-Monosseuxuais**, resgatando a história da luta por direitos e a evolução da Psicologia frente a essas identidades.

## 🚀 Como executar o projeto localmente

Como o site consome arquivos JSON (`fetch`), ele precisa ser executado através de um servidor local (abrir o arquivo `index.html` diretamente não funciona por questões de segurança do navegador).

Você pode escolher uma das duas opções abaixo:

### Opção 1: Usando Python (Recomendado)
Se você tem o Python instalado, abra o terminal na pasta do projeto e rode:
```bash
python3 -m http.server 8000
```
Depois, acesse no navegador: `http://localhost:8000`

### Opção 2: Usando Node.js
Se você tem o Node.js instalado, abra o terminal na pasta do projeto e rode:
```bash
npx serve .
```
O terminal vai mostrar o endereço local (geralmente `http://localhost:3000`).

## 🛠️ Tecnologias Utilizadas
- **HTML5** e **CSS3** (design responsivo, modo claro/escuro com variáveis CSS).
- **JavaScript Vanilla** (manipulação de DOM, manipulação de JSON, modal/acordeão nativos).
- **JSON** como banco de dados estático (`dados.json`, `conceitos.json`, `antes-identidades.json`).

## ♿ Acessibilidade
O projeto foi construído pensando em acessibilidade:
- Navegação por teclado e atributos ARIA (leitores de tela).
- Textos alternativos descritivos em todas as imagens históricas.
- Alto contraste e suporte automático a `prefers-color-scheme`.

## 👥 O Grupo 5
- Ana Lúcia de Oliveira Monteiro
- Dominique Braz Costa
- Fernando Mothé
- Flávio Raphael Barcellos
- Julia Marques Rodrigues de Lima
- Maria Clara Costa
- Renata Oliveira Vieira
