// ---------- Config ----------
const CORES = { direitos: "#2b6cb0", ciencia: "#6b46c1", bi: "#d53f8c" };
const LABELS = { direitos: "Direitos", ciencia: "Ciência/Psi", bi: "Bi / Não Monossexual" };
const MODAL_IDS = {
  dialog: "modal-evento",
  fechar: "modal-fechar",
  data: "modal-data",
  titulo: "modal-titulo",
  resumo: "modal-resumo",
  fonte: "modal-fonte",
};

let eventos = [];
let filtroEixo = "bi";
let filtroPais = "brasil";

// ---------- Carregar dados ----------
async function carregar() {
  try {
    const base = new URL(".", window.location.href);
    const resp = await fetch(new URL("dados.json", base));
    if (!resp.ok) throw new Error("Falha ao carregar dados.json");
    const json = await resp.json();
    eventos = json.eventos
      .slice()
      .sort((a, b) => a.ano - b.ano);
    render();
  } catch (err) {
    console.error(err);
    document.getElementById("timeline").innerHTML =
      '<p class="vazio">Não foi possível carregar os dados. Rode via servidor local (ex.: <code>python -m http.server</code>).</p>';
  }
}

// ---------- Render ----------
function render() {
  const timeline = document.getElementById("timeline");
  const vazio = document.getElementById("vazio");
  timeline.innerHTML = "";

  const filtrados = eventos.filter(ev => {
    const okEixo = filtroEixo === "todos" || ev.eixo === filtroEixo;
    const okPais = filtroPais === "todos" || ev.pais === filtroPais;
    return okEixo && okPais;
  });

  vazio.hidden = filtrados.length > 0;

  filtrados.forEach(ev => {
    const artigo = document.createElement("article");
    artigo.className = "evento";
    artigo.style.setProperty("--cor-eixo", CORES[ev.eixo] || "#888");
    artigo.dataset.id = ev.id;

    // Verifica se o evento tem imagem
    const temImagem = ev.imagem ? `
      <img class="timeline-imagem" src="${ev.imagem}" alt="${ev.alt || 'Imagem histórica'}" onerror="this.style.display='none'">
      ${ev.legenda ? `<p class="timeline-legenda" id="legenda-${ev.id}">${ev.legenda}</p>` : ''}
    ` : '';

    artigo.innerHTML = `
      <article class="timeline-card acordeao-card">
        <button class="acordeao-botao card" aria-expanded="false" aria-label="${ev.titulo}, ${ev.data}">
          <div class="card-topo" style="width: 100%;">
            <span class="ano">${ev.data}</span>
            <span class="tag">${LABELS[ev.eixo] || ev.eixo}</span>
          </div>
          <h2 class="titulo" style="text-align: left; margin-top: 0.5rem;">${ev.titulo}</h2>
          <span class="seta" aria-hidden="true" style="position: absolute; right: 1rem; top: 1rem;">▼</span>
        </button>
        
        <div class="acordeao-conteudo">
          ${temImagem}
          <p>${ev.resumo}</p>
          <p class="fonte" id="fonte-${ev.id}">Fonte: ${ev.fonte} · ${ev.pais === "brasil" ? "Brasil" : "Mundo"}</p>
        </div>
      </article>
    `;

    timeline.appendChild(artigo);

    // Transforma URLs da fonte em links clicáveis dentro do acordeão
    const fonteEl = document.getElementById(`fonte-${ev.id}`);
    if (fonteEl) {
      escreverFonteComLinks(fonteEl, fonteEl.textContent);
    }
    // Transforma URLs da legenda em links clicáveis
    const legendaEl = document.getElementById(`legenda-${ev.id}`);
    if (legendaEl) {
      escreverFonteComLinks(legendaEl, legendaEl.textContent);
    }
  });

  observar();
}

// ---------- Animação de entrada ----------
let observer;
function observar() {
  if (observer) observer.disconnect();

  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduzir) {
    document.querySelectorAll(".evento").forEach(el => el.classList.add("visivel"));
    return;
  }

  observer = new IntersectionObserver((entradas) => {
    entradas.forEach(ent => {
      if (ent.isIntersecting) {
        ent.target.classList.add("visivel");
        observer.unobserve(ent.target);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll(".evento").forEach(el => observer.observe(el));
}

// ---------- Modal ----------
// Função auxiliar: escapa HTML e transforma URLs em links <a>
function escreverFonteComLinks(elemento, texto) {
  // 1. Escapa caracteres HTML para evitar injeção (o "problema de segurança")
  const textoEscapado = texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // 2. Encontra URLs (http:// ou https://) e as transforma em links
  const textoComLinks = textoEscapado.replace(
    /(https?:\/\/[^\s]+)/g,
    '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
  );

  // 3. Insere o resultado no elemento
  elemento.innerHTML = textoComLinks;
}

function abrirModal(ev) {
  const dialog = document.getElementById(MODAL_IDS.dialog);
  if (!dialog) return;

  document.getElementById(MODAL_IDS.data).textContent = ev.data;
  document.getElementById(MODAL_IDS.titulo).textContent = ev.titulo;
  document.getElementById(MODAL_IDS.resumo).textContent = ev.resumo;
  
  // A linha abaixo foi trocada: agora usa a função auxiliar para gerar links
  const fonteEl = document.getElementById(MODAL_IDS.fonte);
  const textoFonte = `Fonte: ${ev.fonte} · ${ev.pais === "brasil" ? "Brasil" : "Mundo"}`;
  escreverFonteComLinks(fonteEl, textoFonte);

  dialog.style.setProperty("--cor-eixo", CORES[ev.eixo] || "#888");
  dialog.showModal();
}

function fecharModal() {
  const dialog = document.getElementById(MODAL_IDS.dialog);
  if (dialog && dialog.open) dialog.close();
}

function ligarModal() {
  const dialog = document.getElementById(MODAL_IDS.dialog);
  const botaoFechar = document.getElementById(MODAL_IDS.fechar);
  if (!dialog || !botaoFechar) return;

  botaoFechar.addEventListener("click", fecharModal);

  // Clique no backdrop: o <dialog> recebe o clique, mas o conteúdo
  // interno não. Se o alvo do clique for o próprio <dialog>, foi backdrop.
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) fecharModal();
  });

  // Esc já fecha por padrão em <dialog> nativo, mas garantimos aqui
  // também por consistência com navegadores antigos.
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    fecharModal();
  });
}

// ---------- Conceitos ----------
async function carregarConceitos() {
  try {
    const base = new URL(".", window.location.href);
    const resp = await fetch(new URL("conceitos.json", base));
    if (!resp.ok) throw new Error("Falha ao carregar conceitos.json");
    const json = await resp.json();
    renderConceitos(json.conceitos || []);
  } catch (err) {
    console.error("Erro ao carregar conceitos:", err);
    const lista = document.getElementById("conceitos-lista");
    if (lista) {
      lista.innerHTML = '<p class="vazio">Não foi possível carregar os conceitos.</p>';
    }
  }
}

function renderConceitos(conceitos) {
  const lista = document.getElementById("conceitos-lista");
  if (!lista) return;
  lista.innerHTML = "";

  if (conceitos.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhum conceito cadastrado.</p>';
    return;
  }

  // NOVO: Ordena os conceitos alfabeticamente pelo título
  conceitos.sort((a, b) => a.titulo.localeCompare(b.titulo));

  conceitos.forEach(c => {
    const card = document.createElement("article");
    card.className = "conceito-card acordeao-card";
    
    // Verifica se o conceito tem imagem
    const temImagem = c.imagem ? `
      <img class="timeline-imagem" src="${c.imagem}" alt="${c.alt || 'Imagem ilustrativa'}" onerror="this.style.display='none'">
      ${c.legenda ? `<p class="timeline-legenda" id="legenda-conceito-${c.id}">${c.legenda}</p>` : ''}
    ` : '';

    card.innerHTML = `
      <button class="acordeao-botao" aria-expanded="false">
        <h3 class="titulo" style="margin: 0;">${c.titulo}</h3>
        <span class="seta" aria-hidden="true">▼</span>
      </button>
      <div class="acordeao-conteudo">
        ${temImagem}
        <p>${c.resumo}</p>
        <p class="conceito-fonte" id="fonte-conceito-${c.id}">${c.fonte}</p>
      </div>
    `;
    lista.appendChild(card);

    // Transforma URLs da fonte em links clicáveis
    const fonteEl = document.getElementById(`fonte-conceito-${c.id}`);
    if (fonteEl) {
      escreverFonteComLinks(fonteEl, fonteEl.textContent);
    }

    // Transforma URLs da legenda em links clicáveis (se houver imagem)
    const legendaEl = document.getElementById(`legenda-conceito-${c.id}`);
    if (legendaEl) {
      escreverFonteComLinks(legendaEl, legendaEl.textContent);
    }
  });
}

function abrirModalConceitos() {
  const dialog = document.getElementById("modal-conceitos");
  if (!dialog) return;
  dialog.showModal();
}

function ligarModalConceitos() {
  const dialog = document.getElementById("modal-conceitos");
  const btnAbrir = document.getElementById("btn-conceitos");
  const btnFechar = document.getElementById("modal-conceitos-fechar");
  if (!dialog || !btnAbrir || !btnFechar) return;

  btnAbrir.addEventListener("click", abrirModalConceitos);
  btnFechar.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    dialog.close();
  });
}

// ---------- Antes das Identidades ----------
async function carregarAntesIdentidades() {
  try {
    const base = new URL(".", window.location.href);
    const resp = await fetch(new URL("antes-identidades.json", base));
    if (!resp.ok) throw new Error("Falha ao carregar antes-identidades.json");
    const json = await resp.json();
    renderAntesIdentidades(json.marcadores || []);
  } catch (err) {
    console.error("Erro ao carregar antes-identidades:", err);
    const lista = document.getElementById("antes-identidades-lista");
    if (lista) {
      lista.innerHTML = '<p class="vazio">Não foi possível carregar os marcadores históricos.</p>';
    }
  }
}

function renderAntesIdentidades(marcadores) {
  const lista = document.getElementById("antes-identidades-lista");
  if (!lista) return;
  lista.innerHTML = "";

  if (marcadores.length === 0) {
    lista.innerHTML = '<p class="vazio">Nenhum marcador cadastrado.</p>';
    return;
  }

  marcadores.forEach(m => {
    const card = document.createElement("article");
    card.className = "antes-card acordeao-card";
    card.innerHTML = `
      <button class="acordeao-botao" aria-expanded="false">
        <div>
          <h3 class="titulo" style="margin: 0;">${m.epoca}</h3>
          <span class="antes-periodo" style="display: block; margin-bottom: 0;">${m.periodo}</span>
        </div>
        <span class="seta" aria-hidden="true">▼</span>
      </button>
      <div class="acordeao-conteudo">
        <img class="antes-imagem" src="${m.imagem}" alt="${m.alt || 'Ilustração conceitual: ' + m.epoca}" onerror="this.style.display='none'">
        <p class="legenda-imagem">${m.legenda || '(Legenda não informada)'}</p>
        <p>${m.texto}</p>
        <p class="antes-pergunta">${m.pergunta}</p>
        <span class="antes-fontes">${m.fontes}</span>
      </div>
    `;
    lista.appendChild(card);
  });
}

function abrirModalAntes() {
  const dialog = document.getElementById("modal-antes-identidades");
  if (!dialog) return;
  dialog.showModal();
}

function ligarModalAntes() {
  const dialog = document.getElementById("modal-antes-identidades");
  const btnAbrir = document.getElementById("btn-antes-identidades");
  const btnFechar = document.getElementById("modal-antes-fechar");
  if (!dialog || !btnAbrir || !btnFechar) return;

  btnAbrir.addEventListener("click", abrirModalAntes);
  btnFechar.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    dialog.close();
  });
}

// ---------- Modal Institucional ----------
function abrirModalInstitucional() {
  const dialog = document.getElementById("modal-institucional");
  if (!dialog) return;
  dialog.showModal();
}

function ligarModalInstitucional() {
  const dialog = document.getElementById("modal-institucional");
  const btnAbrir = document.getElementById("btn-institucional");
  const btnFechar = document.getElementById("modal-inst-fechar");
  if (!dialog || !btnAbrir || !btnFechar) return;

  btnAbrir.addEventListener("click", abrirModalInstitucional);
  btnFechar.addEventListener("click", () => dialog.close());

  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("cancel", (e) => {
    e.preventDefault();
    dialog.close();
  });
}

// ---------- Filtros ----------
function ligarFiltros() {
  document.querySelectorAll('[data-eixo]').forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll('[data-eixo]').forEach(b => b.classList.remove("ativo"));
      btn.classList.add("ativo");
      filtroEixo = btn.dataset.eixo;
      render();
    });
  });

  document.querySelectorAll('[data-pais]').forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll('[data-pais]').forEach(b => b.classList.remove("ativo"));
      btn.classList.add("ativo");
      filtroPais = btn.dataset.pais;
      render();
    });
  });
}

// ---------- Tema (Claro / Escuro) ----------
function aplicarTema(tema) {
  const body = document.body;
  const icone = document.getElementById("icone-tema");

  if (tema === "claro") {
    body.classList.remove("modo-escuro");
    body.classList.add("modo-claro");
    if (icone) icone.textContent = "☀️";
  } else {
    body.classList.remove("modo-claro");
    body.classList.add("modo-escuro");
    if (icone) icone.textContent = "🌙";
  }
}

function iniciarTema() {
  const btnTema = document.getElementById("btn-tema");
  if (!btnTema) return;

  // 1. Verifica se o usuário já escolheu algo antes
  const temaSalvo = localStorage.getItem("tema-preferido");

  if (temaSalvo) {
    aplicarTema(temaSalvo);
  } else {
    // 2. Se não escolheu, segue o sistema
    const prefereEscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    aplicarTema(prefereEscuro ? "escuro" : "claro");
  }

  // 3. Escuta o clique no botão
  btnTema.addEventListener("click", () => {
    const body = document.body;
    const temaAtual = body.classList.contains("modo-claro") ? "claro" : "escuro";
    const novoTema = temaAtual === "claro" ? "escuro" : "claro";

    aplicarTema(novoTema);
    localStorage.setItem("tema-preferido", novoTema);
  });
}

// ---------- Lógica do Acordeão ----------
function ligarAcordeao() {
  // O evento é capturado no document inteiro para funcionar
  // mesmo nos cards que são criados depois (via JS)
  document.addEventListener("click", (e) => {
    // NOVO: Se o clique foi em um link, não faz nada (deixa o link abrir)
    if (e.target.tagName === 'A') return;
    const botao = e.target.closest(".acordeao-botao");
    if (!botao) return;

    const card = botao.closest(".acordeao-card");
    if (!card) return;

    // Alterna a classe
    const estaAberto = card.classList.toggle("aberto");
    
    // Atualiza o aria-expanded para leitores de tela
    botao.setAttribute("aria-expanded", estaAberto ? "true" : "false");
  });
}

// ---------- Init ----------
iniciarTema();
ligarModal();
ligarModalConceitos();
ligarModalAntes();
ligarModalInstitucional();
ligarFiltros();
ligarAcordeao();
carregar();
carregarConceitos();
carregarAntesIdentidades();
