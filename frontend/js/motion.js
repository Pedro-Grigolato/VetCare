(function () {
"use strict";
/* ==========================================================================
   motion.js — sistema de movimento da VetCare
   --------------------------------------------------------------------------
   Sem dependências. Tudo via IntersectionObserver, CSS e Web Animations API.
   Exporta o que o script.js já importava (observadorDeRevelacao, iniciarMovimento) e
   mais alguns módulos reutilizáveis.

   Atributos de HTML usados:
     data-revelar="cima|baixo|esquerda|direita|escala|esmaecer"   entrada ao rolar
     .revelar                                      o mesmo que data-revelar="cima"
     data-atraso-revelar="120"                       atraso extra em ms
     data-escalonar="90"                             atraso sequencial dos filhos
     data-contador="123"                            contador animado
     data-acordeao                                acordeão em <details>
     data-carrossel                                 carrossel (veja o modelo no index.html)
   ========================================================================== */

const CONSULTA_MOVIMENTO_REDUZIDO = "(prefers-reduced-motion: reduce)";
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const prefereMovimentoReduzido = () =>
  typeof window.matchMedia === "function" &&
  window.matchMedia(CONSULTA_MOVIMENTO_REDUZIDO).matches;

const adiar = (fn, wait = 150) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
};

/* --------------------------------------------------------------------------
   1. Scroll reveal
   Um único observer para a página inteira. Cada elemento é observado até
   aparecer uma vez e depois é liberado: nada reanima ao rolar de volta.
   Devolve null quando o usuário prefere menos movimento (ou sem suporte);
   nesse caso a classe .js-movimento não existe e tudo fica visível.
   -------------------------------------------------------------------------- */
let revelacaoCompartilhada = null;

function observadorDeRevelacao() {
  if (revelacaoCompartilhada) return revelacaoCompartilhada;
  if (!("IntersectionObserver" in window) || prefereMovimentoReduzido()) return null;

  revelacaoCompartilhada = new IntersectionObserver(
    (entries, observador) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("visivel");
        observer.unobserve(entry.target);
      }
    },
    // Sem margem negativa: elementos pequenos no fim da página também aparecem.
    { threshold: 0.12 },
  );
  document.documentElement.classList.add("js-movimento");
  return revelacaoCompartilhada;
}

function configurarEscalonamento(root = document) {
  $$("[data-escalonar]", root).forEach((grupo) => {
    const step = Number(grupo.dataset.escalonar) || 90;
    [...group.children].forEach((child, index) => {
      child.style.setProperty("--atraso-revelar", `${index * step}ms`);
    });
  });
  $$("[data-atraso-revelar]", root).forEach((el) => {
    el.style.setProperty("--atraso-revelar", `${Number(el.dataset.atrasoRevelar) || 0}ms`);
  });
}

function observarRevelacoes(root = document) {
  const observer = observadorDeRevelacao();
  if (!observador) return;
  $$(".revelar:not(.visivel), [data-revelar]:not(.visivel)", root).forEach((el) =>
    observer.observe(el),
  );
}

/* --------------------------------------------------------------------------
   2. Header: aparência muda ao rolar (sentinela, sem listener de scroll)
   -------------------------------------------------------------------------- */
function iniciarCabecalho() {
  const cabecalho = $("#cabecalho");
  if (!cabecalho || !("IntersectionObserver" in window)) return;
  const sentinela = document.createElement("div");
  sentinela.className = "sentinela-rolagem";
  sentinela.setAttribute("aria-hidden", "true");
  document.body.prepend(sentinela);
  new IntersectionObserver(([entry]) => {
    cabecalho.classList.toggle("rolado", !entry.isIntersecting);
  }).observe(sentinela);
}

/* --------------------------------------------------------------------------
   3. Hero: título por palavras, parallax leve, pausa fora da tela
   -------------------------------------------------------------------------- */
function dividirPalavras(el) {
  let index = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const fragment = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            fragment.append(document.createTextNode(part));
            return;
          }
          const word = document.createElement("span");
          word.className = "palavra";
          word.style.setProperty("--w", String(index++));
          const inner = document.createElement("span");
          inner.textContent = part;
          word.append(inner);
          fragment.append(word);
        });
        child.replaceWith(fragment);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        walk(child);
      }
    });
  };
  walk(el);
}

function iniciarDestaque() {
  const destaque = $(".destaque");
  if (!destaque) return;
  const reduced = prefereMovimentoReduzido();

  const titulo = $(".destaque-texto h1", destaque);
  if (titulo && !reduced) dividirPalavras(titulo);

  if (!("IntersectionObserver" in window)) return;
  let ticking = false;
  let listening = false;

  const update = () => {
    ticking = false;
    const shift = Math.min(window.scrollY, destaque.offsetHeight);
    destaque.style.setProperty("--deslocamento-destaque", shift.toFixed(1));
  };
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  };

  new IntersectionObserver(([entry]) => {
    destaque.classList.toggle("fora-da-tela", !entry.isIntersecting);
    if (reduced) return;
    if (entry.isIntersecting && !listening) {
      listening = true;
      window.addEventListener("scroll", onScroll, { passive: true });
      update();
    } else if (!entry.isIntersecting && listening) {
      listening = false;
      window.removeEventListener("scroll", onScroll);
    }
  }).observe(destaque);
}

/* --------------------------------------------------------------------------
   4. Marquee infinito
   Duplica o grupo para o loop ser contínuo (-50% = exatamente um grupo).
   -------------------------------------------------------------------------- */
function iniciarFaixaRolante() {
  const faixa = $(".faixa-rolante");
  const trilho = faixa && $(".faixa-rolante-trilho", faixa);
  const grupo = trilho && $(".faixa-rolante-grupo", trilho);
  if (!grupo) return;

  const copia = grupo.cloneNode(true);
  copia.setAttribute("aria-hidden", "true");
  trilho.append(copia);
  faixa.classList.add("pronto");

  // Velocidade constante (~70 px/s) independente da largura da tela.
  const setSpeed = () => {
    const width = grupo.getBoundingClientRect().width;
    if (width) faixa.style.setProperty("--duracao-faixa", `${Math.max(18, width / 70).toFixed(1)}s`);
  };
  setSpeed();
  window.addEventListener("resize", adiar(setSpeed, 200));
  document.fonts?.ready.then(setSpeed);


  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      faixa.classList.toggle("fora-da-tela", !entry.isIntersecting);
    }).observe(faixa);
  }
}

/* --------------------------------------------------------------------------
   5. Contadores animados (uma vez por carregamento)
   Só anima o número que estiver em data-contador: nada é inventado aqui.
   -------------------------------------------------------------------------- */
const suavizarSaidaExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

function iniciarContadores(root = document) {
  const contadores = $$("[data-contador]", root).filter((el) => !el.dataset.contadorPronto);
  if (!contadores.length) return;
  const reduced = prefereMovimentoReduzido();
  const decimalsOf = (el) => Number(el.dataset.contadorDecimais) || 0;
  const format = (el, value) =>
    `${el.dataset.contadorPrefixo || ""}${new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: decimalsOf(el),
      maximumFractionDigits: decimalsOf(el),
    }).format(value)}${el.dataset.contadorSufixo || ""}`;

  contadores.forEach((el) => {
    el.dataset.contadorPronto = "true";
    const target = Number(el.dataset.contador) || 0;
    // Leitores de tela recebem o valor final; o número animado fica oculto.
    el.innerHTML = `<span aria-hidden="true">${format(el, reduced ? target : 0)}</span><span class="somente-leitor">${format(el, target)}</span>`;
  });
  if (reduced || !("IntersectionObserver" in window)) return;

  const run = (el) => {
    const target = Number(el.dataset.contador) || 0;
    const visual = $("span[aria-hidden]", el);
    const duration = 1600;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      visual.textContent = format(el, target * suavizarSaidaExpo(progress));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        run(entry.target);
      });
    },
    { threshold: 0.5 },
  );
  contadores.forEach((el) => observer.observe(el));
}

/* --------------------------------------------------------------------------
   6. Acordeão em <details> (abre e fecha com altura animada)
   Mantém o <details>/<summary> nativo: teclado, leitor de tela e toque
   continuam funcionando. Sem animação disponível, o comportamento nativo.
   -------------------------------------------------------------------------- */
const animacoesAcordeao = new WeakMap();

function alternarDetalhes(details, summary) {
  const from = details.getBoundingClientRect().height;
  animacoesAcordeao.get(details)?.cancel();

  const border = parseFloat(getComputedStyle(details).borderBottomWidth) || 0;
  const collapsed = summary.getBoundingClientRect().height + border;
  const opening = !details.open || details.dataset.estado === "fechando";

  details.dataset.estado = opening ? "abrindo" : "fechando";
  details.style.overflow = "hidden";
  if (opening) details.open = true;
  const to = opening ? details.getBoundingClientRect().height : collapsed;

  const animation = details.animate(
    { height: [`${from}px`, `${to}px`] },
    { duration: opening ? 420 : 320, easing: "cubic-bezier(.22, 1, .36, 1)", fill: "forwards" },
  );
  animacoesAcordeao.set(details, animation);
  animation.onfinish = () => {
    if (!opening) details.open = false;
    animation.cancel();
    animacoesAcordeao.delete(details);
    details.style.overflow = "";
    delete details.dataset.estado;
  };
}

function iniciarAcordeao(root = document) {
  $$("[data-acordeao]", root).forEach((grupo) => {
    if (grupo.dataset.acordeaoPronto) return;
    grupo.dataset.acordeaoPronto = "true";
    grupo.addEventListener("click", (event) => {
      const summary = event.target.closest("summary");
      const details = summary?.parentElement;
      if (!details || details.tagName !== "DETAILS" || !grupo.contains(details)) return;
      if (prefereMovimentoReduzido() || typeof details.animate !== "function") return;
      event.preventDefault();
      alternarDetalhes(details, summary);
    });
  });
}

/* --------------------------------------------------------------------------
   7. Carrossel (setas, indicadores, arraste por toque/mouse e teclado)
   -------------------------------------------------------------------------- */
function iniciarCarrossel(root) {
  if (root.dataset.carrosselPronto) return;
  const janela = $(".carrossel-janela", root);
  const trilho = $(".carrossel-trilho", root);
  const slides = trilho ? $$(".carrossel-slide", trilho) : [];
  if (!janela || slides.length === 0) return;
  root.dataset.carrosselPronto = "true";

  const anterior = $("[data-carrossel-anterior]", root);
  const proximo = $("[data-carrossel-proximo]", root);
  const caixaDePontos = $(".carrossel-pontos", root);
  let index = 0;

  const pontos = slides.map((_, i) => {
    const ponto = document.createElement("button");
    ponto.type = "button";
    ponto.className = "carrossel-ponto";
    ponto.setAttribute("aria-label", `Ir para o slide ${i + 1} de ${slides.length}`);
    ponto.addEventListener("click", () => go(i));
    caixaDePontos?.append(ponto);
    return ponto;
  });

  function render() {
    trilho.style.setProperty("--indice", String(index));
    trilho.style.setProperty("--arraste", "0px");
    slides.forEach((slide, i) => {
      const active = i === index;
      slide.classList.toggle("ativo", active);
      slide.setAttribute("aria-hidden", String(!active));
      slide.toggleAttribute("inert", !active);
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `${i + 1} de ${slides.length}`);
    });
    pontos.forEach((ponto, i) => ponto.setAttribute("aria-current", String(i === index)));
  }

  function go(target) {
    index = (target + slides.length) % slides.length;
    render();
  }

  if (slides.length < 2) {
    [anterior, proximo, caixaDePontos].forEach((el) => el && (el.hidden = true));
  }
  anterior?.addEventListener("click", () => go(index - 1));
  proximo?.addEventListener("click", () => go(index + 1));

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(slides.length - 1);
    else return;
    event.preventDefault();
  });

  // Arraste: só captura o ponteiro depois de passar de 6 px (cliques seguem normais).
  let startX = 0;
  let dx = 0;
  let pressed = false;
  let captured = false;
  let suppressClick = false;

  janela.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pressed = true;
    captured = false;
    startX = event.clientX;
    dx = 0;
  });
  janela.addEventListener("pointermove", (event) => {
    if (!pressed) return;
    dx = event.clientX - startX;
    if (!captured && Math.abs(dx) > 6) {
      captured = true;
      janela.setPointerCapture(event.pointerId);
      trilho.classList.add("arrastando");
    }
    if (captured) trilho.style.setProperty("--arraste", `${dx}px`);
  });
  const finishDrag = () => {
    if (!pressed) return;
    pressed = false;
    trilho.classList.remove("arrastando");
    const threshold = Math.min(120, janela.clientWidth * 0.18);
    if (captured) suppressClick = true;
    if (dx < -threshold) go(index + 1);
    else if (dx > threshold) go(index - 1);
    else render();
    captured = false;
    dx = 0;
  };
  janela.addEventListener("pointerup", finishDrag);
  janela.addEventListener("pointercancel", finishDrag);
  janela.addEventListener(
    "click",
    (event) => {
      if (!suppressClick) return;
      suppressClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    true,
  );

  render();
}

function iniciarCarrosseis(root = document) {
  $$("[data-carrossel]", root).forEach(iniciarCarrossel);
}

/* --------------------------------------------------------------------------
   8. Rastro de patinhas no cursor
   Só com mouse (sem toque) e sem "menos movimento". No máximo 4 patinhas na
   tela: quando surge a quinta, a mais antiga some. Cada uma desaparece sozinha.
   -------------------------------------------------------------------------- */
function iniciarRastroPatinhas({
  max = 4,
  spacing = 56,
  src = "img/pata-cursor.png",
  lifetime = 1100,
} = {}) {
  if (prefereMovimentoReduzido()) return;
  if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;

  const probe = new Image();
  probe.onload = () => comecarRastroPatinhas({ max, spacing, src, lifetime });
  probe.src = src;
}

function comecarRastroPatinhas({ max, spacing, src, lifetime }) {
  const camada = document.createElement("div");
  camada.className = "rastro-patinhas";
  camada.setAttribute("aria-hidden", "true");
  document.body.append(camada);

  let lastX = null;
  let lastY = null;
  let side = 1;

  const spawn = (x, y, angle) => {
    const patinha = document.createElement("img");
    patinha.className = "patinha";
    patinha.src = src;
    patinha.alt = "";
    patinha.draggable = false;
    patinha.style.left = `${x}px`;
    patinha.style.top = `${y}px`;
    patinha.style.setProperty("--rotacao-patinha", `${angle}deg`);
    patinha.style.setProperty("--vida-patinha", `${lifetime}ms`);
    patinha.addEventListener("animationend", () => patinha.remove(), { once: true });
    camada.append(patinha);
    while (camada.children.length > max) camada.firstElementChild.remove();
  };

  document.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      if (lastX === null) {
        lastX = event.clientX;
        lastY = event.clientY;
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      const dist = Math.hypot(dx, dy);
      if (dist < spacing) return;
      // Afasta cada pata um pouco para o lado, alternando esquerda/direita.
      const nx = -dy / dist;
      const ny = dx / dist;
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      spawn(event.clientX + nx * 10 * side, event.clientY + ny * 10 * side, angle);
      side *= -1;
      lastX = event.clientX;
      lastY = event.clientY;
    },
    { passive: true },
  );
  document.addEventListener("pointerleave", () => {
    lastX = lastY = null;
  });
}

/* --------------------------------------------------------------------------
   Ponto de entrada
   -------------------------------------------------------------------------- */
function iniciarMovimento() {
  if (iniciarMovimento.done) return;
  iniciarMovimento.done = true;

  configurarEscalonamento();
  observarRevelacoes();
  iniciarCabecalho();
  iniciarDestaque();
  iniciarFaixaRolante();
  iniciarContadores();
  iniciarAcordeao();
  iniciarCarrosseis();
  iniciarRastroPatinhas();
  document.documentElement.classList.add("movimento-pronto");
}

window.VetMovimento = { observadorDeRevelacao, iniciarMovimento, iniciarContadores, iniciarAcordeao, iniciarCarrossel, iniciarCarrosseis, iniciarRastroPatinhas };

})();