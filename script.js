// Troque pelo número da doceria (código do país + DDD + número, só dígitos)
const WHATSAPP = "+5583993430606";

const sabores = [
  {
    nome: "Tradicional",
    foto: "fotos/tradicional.jpeg",
    descricao: "Massa macia com gotas e cobertura de chocolate.",
    precos: { "200g": 20, "500g": 35 }
  },
  {
    nome: "Ninho Trufado",
    foto: "fotos/ninho.jpeg",
    descricao: "Massa macia com gotas de chocolate, recheado com creme de Ninho trufado e cobertura de chocolate branco.",
    precos: { "200g": 27, "500g": 46 }
  },
  {
    nome: "Nutella Trufado",
    foto: "fotos/nutella.jpeg",
    descricao: "Massa macia com gotas de chocolate, recheado de Nutella e cobertura de avelã.",
    precos: { "200g": 28, "500g": 50 }
  },
  {
    nome: "Pistache",
    foto: "fotos/pistache.jpeg",
    descricao: "Massa macia com gotas de chocolate, recheado de creme de pistache e cobertura de chocolate com pedaços de pistache.",
    precos: { "200g": 32, "500g": 65 }
  },
  {
    nome: "Kinder Bueno",
    foto: "fotos/kinder.jpeg",
    descricao: "Massa macia com gotas de chocolate, recheado com creme de Kinder White e cobertura de chocolate branco com pedaços de Kinder Bueno",
    precos: { "200g": 32, "500g": 65 }
  }
];

const formatarPreco = (valor) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const linkWhats = (mensagem) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

/* =========================================================
   CARRINHO
   Cada item: { id: "Nome|200g", nome, tamanho, preco, foto, qtd }
   ========================================================= */
let carrinho = [];

try {
  carrinho = JSON.parse(localStorage.getItem("carrinhoDoceAurea")) || [];
} catch (e) {
  carrinho = [];
}

const el = {
  botao: document.getElementById("carrinhoBotao"),
  contador: document.getElementById("carrinhoContador"),
  gaveta: document.getElementById("carrinho"),
  fundo: document.getElementById("carrinhoFundo"),
  fechar: document.getElementById("carrinhoFechar"),
  itens: document.getElementById("carrinhoItens"),
  total: document.getElementById("carrinhoTotal"),
  finalizar: document.getElementById("carrinhoFinalizar")
};

function salvarCarrinho() {
  try {
    localStorage.setItem("carrinhoDoceAurea", JSON.stringify(carrinho));
  } catch (e) {}
}

function abrirCarrinho(abrir) {
  el.gaveta.classList.toggle("aberto", abrir);
  el.fundo.classList.toggle("aberto", abrir);
  el.gaveta.setAttribute("aria-hidden", String(!abrir));
  document.body.style.overflow = abrir ? "hidden" : "";
}

function adicionarAoCarrinho(sabor, tamanho) {
  const id = `${sabor.nome}|${tamanho}`;
  const existente = carrinho.find((i) => i.id === id);

  if (existente) {
    existente.qtd += 1;
  } else {
    carrinho.push({
      id,
      nome: sabor.nome,
      tamanho,
      preco: sabor.precos[tamanho],
      foto: sabor.foto,
      qtd: 1
    });
  }
  renderizarCarrinho();
}

function alterarQuantidade(id, delta) {
  const item = carrinho.find((i) => i.id === id);
  if (!item) return;
  item.qtd += delta;
  if (item.qtd <= 0) carrinho = carrinho.filter((i) => i.id !== id);
  renderizarCarrinho();
}

function removerItem(id) {
  carrinho = carrinho.filter((i) => i.id !== id);
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const totalItens = carrinho.reduce((soma, i) => soma + i.qtd, 0);
  const totalValor = carrinho.reduce((soma, i) => soma + i.qtd * i.preco, 0);

  el.contador.textContent = totalItens;
  el.total.textContent = formatarPreco(totalValor);

  if (carrinho.length === 0) {
    el.itens.innerHTML = `<li class="carrinho-vazio">Seu carrinho está vazio. Escolha um sabor para começar.</li>`;
    el.finalizar.setAttribute("aria-disabled", "true");
    el.finalizar.removeAttribute("href");
  } else {
    el.itens.innerHTML = carrinho
      .map(
        (i) => `
        <li class="item-carrinho">
          <img src="${i.foto}" alt="">
          <div>
            <h3>${i.nome}</h3>
            <small>${i.tamanho} · ${formatarPreco(i.preco)} cada</small>
            <div class="item-controles">
              <button type="button" data-acao="menos" data-id="${i.id}" aria-label="Diminuir quantidade de ${i.nome} ${i.tamanho}">−</button>
              <span>${i.qtd}</span>
              <button type="button" data-acao="mais" data-id="${i.id}" aria-label="Aumentar quantidade de ${i.nome} ${i.tamanho}">+</button>
            </div>
          </div>
          <div>
            <span class="item-subtotal">${formatarPreco(i.qtd * i.preco)}</span>
            <button type="button" class="item-remover" data-acao="remover" data-id="${i.id}">Remover</button>
          </div>
        </li>`
      )
      .join("");

    const linhas = carrinho.map(
      (i) => `• ${i.qtd}x Chocotone ${i.nome} (${i.tamanho}) - ${formatarPreco(i.qtd * i.preco)}`
    );
    const mensagem =
      `Olá! Gostaria de fazer uma encomenda de Natal:\n\n${linhas.join("\n")}\n\nTotal: ${formatarPreco(totalValor)}`;

    el.finalizar.removeAttribute("aria-disabled");
    el.finalizar.href = linkWhats(mensagem);
  }

  salvarCarrinho();
}

// Controles dentro da gaveta (delegação de eventos)
el.itens.addEventListener("click", (e) => {
  const botao = e.target.closest("button[data-acao]");
  if (!botao) return;
  const { acao, id } = botao.dataset;
  if (acao === "mais") alterarQuantidade(id, 1);
  if (acao === "menos") alterarQuantidade(id, -1);
  if (acao === "remover") removerItem(id);
});

el.botao.addEventListener("click", () => abrirCarrinho(true));
el.fechar.addEventListener("click", () => abrirCarrinho(false));
el.fundo.addEventListener("click", () => abrirCarrinho(false));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") abrirCarrinho(false);
});

/* =========================================================
   CARTÕES DE SABORES
   ========================================================= */
const grade = document.getElementById("gradeSabores");

sabores.forEach((sabor) => {
  let tamanhoAtual = "200g";

  const caixa = document.createElement("article");
  caixa.className = "caixa-sabor";
  caixa.innerHTML = `
    <img src="${sabor.foto}" alt="Chocotone ${sabor.nome}" loading="lazy">
    <div class="caixa-corpo">
      <h3>${sabor.nome}</h3>
      <p>${sabor.descricao}</p>
      <div class="tamanhos" role="group" aria-label="Tamanho">
        ${Object.keys(sabor.precos)
          .map((t) => `<button type="button" class="tamanho" data-tamanho="${t}" aria-pressed="${t === tamanhoAtual}">${t}</button>`)
          .join("")}
      </div>
      <p class="preco" aria-live="polite"></p>
      <button type="button" class="botao botao-ouro botao-adicionar">Adicionar ao carrinho</button>
    </div>
  `;

  const preco = caixa.querySelector(".preco");
  const botaoAdicionar = caixa.querySelector(".botao-adicionar");
  const botoesTamanho = caixa.querySelectorAll(".tamanho");

  function atualizar() {
    preco.textContent = formatarPreco(sabor.precos[tamanhoAtual]);
    botoesTamanho.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.tamanho === tamanhoAtual))
    );
  }

  botoesTamanho.forEach((b) =>
    b.addEventListener("click", () => {
      tamanhoAtual = b.dataset.tamanho;
      atualizar();
    })
  );

  botaoAdicionar.addEventListener("click", () => {
    adicionarAoCarrinho(sabor, tamanhoAtual);

    // Feedback rápido no botão
    botaoAdicionar.textContent = `${sabor.nome} ${tamanhoAtual} adicionado`;
    botaoAdicionar.classList.add("adicionado");
    setTimeout(() => {
      botaoAdicionar.textContent = "Adicionar ao carrinho";
      botaoAdicionar.classList.remove("adicionado");
    }, 1400);
  });

  atualizar();
  grade.appendChild(caixa);
});

/* =========================================================
   LINKS GERAIS DE WHATSAPP
   ========================================================= */
const mensagemGeral = "Olá! Gostaria de fazer uma encomenda de Natal.";
document.getElementById("botaoGeral").href = linkWhats(mensagemGeral);
document.getElementById("botaoRodape").href = linkWhats(mensagemGeral);

/* =========================================================
   MENU MOBILE
   ========================================================= */
const menuBotao = document.getElementById("menuBotao");
const menu = document.getElementById("menu");

function alternarMenu(abrir) {
  menu.classList.toggle("aberto", abrir);
  menuBotao.setAttribute("aria-expanded", String(abrir));
}

menuBotao.addEventListener("click", () =>
  alternarMenu(menuBotao.getAttribute("aria-expanded") !== "true")
);
menu.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => alternarMenu(false))
);

// Desenha o carrinho salvo ao carregar a página
renderizarCarrinho();