/* ==========================================================
   VetCare - script.js (em português)
   Campos dos pets seguem o backend (PetResponseDTO):
   id, nome, idade, especie, raca, porte, status, foto
   ========================================================== */

const URL_BASE_API = "http://localhost:8080";

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];

const caminhos = {
  pata: '<path d="M12 11c-1.65 0-3 1.35-3 3 0 .55.2 1.05.55 1.45.75.85 1.95.85 2.7 0 .35-.4.55-.9.55-1.45 0-1.65-1.35-3-3-3zm-5.5 3c-1.38 0-2.5 1.12-2.5 2.5s1.12 2.5 2.5 2.5c1.1 0 2-.72 2.33-1.72-.3-.24-.58-.52-.83-.83-.4-.49-.75-1.05-1-1.65-.25-.1-.5-.25-.5-.3zm11 0c-.25.05-.5.15-.5.3-.25.6-.6 1.16-1 1.65-.25.31-.53.59-.83.83.33 1 1.23 1.72 2.33 1.72 1.38 0 2.5-1.12 2.5-2.5s-1.12-2.5-2.5-2.5zM12 3c-2.76 0-5 2.24-5 5 0 .93.26 1.8.72 2.55.93-.41 1.98-.65 3.08-.65s2.15.24 3.08.65c.46-.75.72-1.62.72-2.55 0-2.76-2.24-5-5-5z"/>',
  coracao: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
  seta: '<path d="M5 12h14M12 5l7 7-7 7"/>',
  menu: '<path d="M3 12h18M3 6h18M3 18h18"/>',
  fechar: '<path d="M18 6L6 18M6 6l12 12"/>',
  busca: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>',
  editar: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',
  casa: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  confirmar: '<polyline points="20 6 9 17 4 12"/>'
};

const icone = (nome) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${caminhos[nome] || caminhos.pata}</svg>`;

// Escapa HTML para evitar injeção de código nos textos vindos do backend.
const escapar = (texto) => {
  if (!texto) return "";
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

// Minúsculas e sem acento: "Médio" -> "medio", "Cão" -> "cao".
const semAcento = (texto) => String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

function iniciarIcones(raiz = document) {
  $$("[data-icone]", raiz).forEach((el) => (el.innerHTML = icone(el.dataset.icone)));
}
iniciarIcones();

if ($("#ano")) $("#ano").textContent = new Date().getFullYear();

const filtros = { especie: "todos", idade: "todos", porte: "todos", busca: "", ordenar: "recentes", apenasFavoritos: false };
const favoritos = new Set();
let limite = 6;
let petSelecionado = null;
let temporizadorAviso;

// Dados de demonstração (usados quando o backend está offline).
let pets = [
  {
    id: 1,
    nome: "Mel",
    especie: "cachorro",
    idade: "adulto",
    idadeMeses: 36,
    sexo: "Fêmea",
    porte: "medio",
    raca: "SRD / Caramelo",
    cidade: "São Paulo",
    personalidade: "Dócil, brincalhona e adora crianças.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "A Mel foi resgatada em uma praça e hoje busca uma família que lhe dê muito carinho e espaço para correr.",
    saude: "Vacinada, castrada e vermifugada.",
    foto: "img/dog1.jpg"
  },
  {
    id: 2,
    nome: "Simba",
    especie: "gato",
    idade: "filhote",
    idadeMeses: 6,
    sexo: "Macho",
    porte: "pequeno",
    raca: "Rajado",
    cidade: "São Paulo",
    personalidade: "Curioso, enérgico e muito ronroncal.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "Simba adora escalar e perseguir bolinhas de papel. Muito carinhoso após gastar sua energia.",
    saude: "Primeira dose de vacina aplicada.",
    foto: "img/gato1.jpg"
  },
  {
    id: 3,
    nome: "Luna",
    especie: "cachorro",
    idade: "idoso",
    idadeMeses: 96,
    sexo: "Fêmea",
    porte: "grande",
    raca: "Labrador Mix",
    cidade: "São Paulo",
    personalidade: "Calma, companheira e obediente.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "Luna é uma senhora elegante que prefere caminhadas tranquilas e longas sonecas ao sol.",
    saude: "Exames geriátricos em dia.",
    foto: "img/dog2.jpg"
  },
  {
    id: 4,
    nome: "Nina",
    especie: "gato",
    idade: "adulto",
    idadeMeses: 24,
    sexo: "Fêmea",
    porte: "pequeno",
    raca: "Preta e Branca",
    cidade: "São Paulo",
    personalidade: "Independente, carinhosa no seu tempo e higiênica.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "Nina é ideal para apartamentos. Adora dormir aos pés da cama e observar pela janela.",
    saude: "Castrada e testada negativa para FIV/FELV.",
    foto: "img/gato2.jpg"
  },
  {
    id: 5,
    nome: "Thor",
    especie: "cachorro",
    idade: "filhote",
    idadeMeses: 8,
    sexo: "Macho",
    porte: "grande",
    raca: "Pastor Mix",
    cidade: "São Paulo",
    personalidade: "Protetor, inteligente e adora aprender truques.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "Thor tem muita energia e precisa de uma família ativa que invista em adestramento positivo.",
    saude: "Com vacinas completas.",
    foto: "img/dog3.jpg"
  },
  {
    id: 6,
    nome: "Mia",
    especie: "gato",
    idade: "adulto",
    idadeMeses: 40,
    sexo: "Fêmea",
    porte: "pequeno",
    raca: "Siamês Mix",
    cidade: "São Paulo",
    personalidade: "Comunicativa, elegante e dengosa.",
    responsavel: "VetCare Resgate",
    contato: "contato@vetcare.org",
    descricao: "Mia conversa com você quando quer sachê e adora um bom cafuné atrás da orelha.",
    saude: "Saúde perfeita e check-up recente.",
    foto: "img/gato3.jpg"
  }
];

// Converte o pet que vem do Spring Boot (PetResponseDTO) para o formato usado na tela.
function normalizarPet(pet) {
  const especieTexto = semAcento(pet.especie);
  return {
    id: pet.id,
    nome: pet.nome || "Pet",
    especie: especieTexto.includes("gat") ? "gato" : "cachorro",
    raca: pet.raca || "SRD",
    cidade: pet.cidade || "Localização não informada",
    porte: semAcento(pet.porte),
    idade: semAcento(pet.idade) || "todos",
    personalidade: pet.personalidade || pet.especie || "Amigável",
    descricao: pet.descricao || pet.historia || "",
    saude: pet.saude || "",
    idadeMeses: pet.idadeMeses,
    status: pet.status,
    foto: pet.foto || ""
  };
}

async function carregarPets() {
  try {
    const resposta = await fetch(`${URL_BASE_API}/api/pets`);
    if (resposta.ok) {
      const petsDoBackend = await resposta.json();
      if (petsDoBackend && petsDoBackend.length > 0) {
        pets = petsDoBackend.map(normalizarPet);
      }
    }
  } catch (e) {
    console.log("Usando dados locais (Backend offline ou indisponível).");
  }
  renderizarPets();
}

function mostrarAviso(mensagem) {
  const aviso = $("#aviso");
  if (!aviso) return;
  aviso.textContent = mensagem;
  aviso.classList.add("visivel");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => {
    aviso.classList.remove("visivel");
  }, 3500);
}

// Ordenação do select "Ordenar por": recentes | nome | jovens | velhos
const ORDEM_FAIXA_ETARIA = { filhote: 0, adulto: 1, idoso: 2 };

function chaveIdade(pet) {
  const faixa = ORDEM_FAIXA_ETARIA[semAcento(pet.idade)];
  if (faixa === undefined) return null; // idade desconhecida vai sempre para o fim
  return faixa * 10000 + (Number(pet.idadeMeses) || 0);
}

function ordenarPets(lista) {
  const copia = [...lista];
  switch (filtros.ordenar) {
    case "nome":
      return copia.sort((a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR", { sensitivity: "base" }));
    case "jovens":
    case "velhos": {
      const sentido = filtros.ordenar === "jovens" ? 1 : -1;
      return copia.sort((a, b) => {
        const ka = chaveIdade(a), kb = chaveIdade(b);
        if (ka === null && kb === null) return 0;
        if (ka === null) return 1;
        if (kb === null) return -1;
        return (ka - kb) * sentido;
      });
    }
    default: // "recentes": ids maiores foram cadastrados depois
      return copia.sort((a, b) => (Number(b.id) || 0) - (Number(a.id) || 0));
  }
}

function renderizarPets() {
  const grade = $("#grade-pets");
  if (!grade) return;

  const filtrados = pets.filter((pet) => {
    // "todos" ou vazio ("") não filtra nada
    if (filtros.especie && filtros.especie !== "todos" && pet.especie !== filtros.especie) return false;
    if (filtros.idade && filtros.idade !== "todos" && semAcento(pet.idade) !== filtros.idade) return false;
    if (filtros.porte && filtros.porte !== "todos" && semAcento(pet.porte) !== filtros.porte) return false;
    if (filtros.apenasFavoritos && !favoritos.has(pet.id)) return false;
    if (filtros.busca && !semAcento(pet.nome).includes(semAcento(filtros.busca))) return false;
    return true;
  });

  const contagem = $("#contagem-resultados");
  if (contagem) {
    contagem.textContent = `${filtrados.length} pet(s) encontrado(s)`;
  }

  const fatia = ordenarPets(filtrados).slice(0, limite);
  grade.innerHTML = fatia
    .map((pet) => {
      const ehFavorito = favoritos.has(pet.id);
      const foto = pet.foto && String(pet.foto).trim() !== "" ? pet.foto : "img/logo.webp";

      return `
      <article class="cartao-pet" data-id="${pet.id}">
        <div class="pet-foto">
          <img src="${escapar(foto)}" alt="${escapar(pet.nome)}" loading="lazy" />
          <button class="botao-icone favorito botao-favorito ${ehFavorito ? "ativo" : ""}" data-id="${pet.id}" aria-label="Favoritar ${escapar(pet.nome)}">
            <span data-icone="coracao"></span>
          </button>
        </div>
        <div class="pet-info">
          <h3>${escapar(pet.nome)}</h3>
          <p class="pet-meta">${escapar(pet.raca)} • ${escapar(pet.cidade)}</p>
          <p class="pet-descricao">${escapar(pet.personalidade)}</p>
          <button class="botao contorno pequeno ver-detalhes" data-id="${pet.id}">Conhecer história</button>
        </div>
      </article>
    `;
    })
    .join("");
  iniciarIcones(grade);

  const botaoCarregarMais = $("#carregar-mais");
  if (botaoCarregarMais) {
    botaoCarregarMais.style.display = limite >= filtrados.length ? "none" : "inline-flex";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  carregarPets();

  $$(".abas-especie .aba").forEach((aba) => {
    aba.addEventListener("click", (e) => {
      $$(".abas-especie .aba").forEach((outra) => {
        outra.classList.remove("ativo");
        outra.setAttribute("aria-pressed", "false");
      });
      const botao = e.currentTarget;
      botao.classList.add("ativo");
      botao.setAttribute("aria-pressed", "true");
      filtros.especie = botao.dataset.especie;
      limite = 6;
      renderizarPets();
    });
  });

  const campoBusca = $("#busca");
  if (campoBusca) {
    campoBusca.addEventListener("input", (e) => {
      filtros.busca = e.target.value.trim();
      limite = 6;
      renderizarPets();
    });
  }

  const seletorIdade = $("#idade");
  if (seletorIdade) {
    seletorIdade.addEventListener("change", (e) => {
      filtros.idade = e.target.value;
      limite = 6;
      renderizarPets();
    });
  }

  const seletorPorte = $("#porte");
  if (seletorPorte) {
    seletorPorte.addEventListener("change", (e) => {
      filtros.porte = e.target.value;
      limite = 6;
      renderizarPets();
    });
  }

  const seletorOrdenar = $("#ordenar");
  if (seletorOrdenar) {
    seletorOrdenar.addEventListener("change", (e) => {
      filtros.ordenar = e.target.value;
      renderizarPets();
    });
  }

  const botaoFiltroFavoritos = $("#filtro-favoritos");
  if (botaoFiltroFavoritos) {
    botaoFiltroFavoritos.addEventListener("click", () => {
      filtros.apenasFavoritos = !filtros.apenasFavoritos;
      botaoFiltroFavoritos.classList.toggle("ativo", filtros.apenasFavoritos);
      botaoFiltroFavoritos.setAttribute("aria-pressed", filtros.apenasFavoritos);
      limite = 6;
      renderizarPets();
    });
  }

  const botaoLimpar = $("#limpar-filtros");
  if (botaoLimpar) {
    botaoLimpar.addEventListener("click", () => {
      filtros.especie = "todos";
      filtros.idade = "todos";
      filtros.porte = "todos";
      filtros.busca = "";
      filtros.ordenar = "recentes";
      filtros.apenasFavoritos = false;
      if ($("#busca")) $("#busca").value = "";
      if ($("#idade")) $("#idade").value = "";
      if ($("#porte")) $("#porte").value = "";
      if ($("#ordenar")) $("#ordenar").value = "recentes";
      if (botaoFiltroFavoritos) {
        botaoFiltroFavoritos.classList.remove("ativo");
        botaoFiltroFavoritos.setAttribute("aria-pressed", "false");
      }
      $$(".abas-especie .aba").forEach((aba) => {
        const ehTodos = aba.dataset.especie === "todos";
        aba.classList.toggle("ativo", ehTodos);
        aba.setAttribute("aria-pressed", ehTodos);
      });
      limite = 6;
      renderizarPets();
    });
  }

  const botaoCarregarMais = $("#carregar-mais");
  if (botaoCarregarMais) {
    botaoCarregarMais.addEventListener("click", () => {
      limite += 6;
      renderizarPets();
    });
  }

  document.addEventListener("click", (e) => {
    const botaoFavorito = e.target.closest(".botao-favorito");
    if (botaoFavorito) {
      const id = Number(botaoFavorito.dataset.id);
      if (favoritos.has(id)) {
        favoritos.delete(id);
        botaoFavorito.classList.remove("ativo");
        mostrarAviso("Removido dos favoritos");
      } else {
        favoritos.add(id);
        botaoFavorito.classList.add("ativo");
        mostrarAviso("Adicionado aos favoritos!");
      }
      const contadorFavoritos = $("#contador-favoritos");
      if (contadorFavoritos) contadorFavoritos.textContent = favoritos.size;
      return;
    }

    const botaoDetalhes = e.target.closest(".ver-detalhes");
    if (botaoDetalhes) {
      const id = Number(botaoDetalhes.dataset.id);
      const pet = pets.find((p) => p.id === id);
      if (pet) {
        petSelecionado = pet;
        const dialogo = $("#dialogo-pet");
        const detalhe = $("#detalhe-pet");
        if (dialogo && detalhe) {
          detalhe.innerHTML = `
            <h2 id="titulo-dialogo-pet">${escapar(pet.nome)}</h2>
            <p><strong>Raça:</strong> ${escapar(pet.raca)} | <strong>Cidade:</strong> ${escapar(pet.cidade)}</p>
            <p>${escapar(pet.descricao)}</p>
            <p><strong>Saúde:</strong> ${escapar(pet.saude)}</p>
            <button class="botao abrir-interesse" data-id="${pet.id}">Quero adotar ${escapar(pet.nome)} <span data-icone="seta"></span></button>
          `;
          iniciarIcones(detalhe);
          dialogo.showModal();
        }
      }
      return;
    }

    const botaoInteresse = e.target.closest(".abrir-interesse");
    if (botaoInteresse && petSelecionado) {
      const dialogoPet = $("#dialogo-pet");
      if (dialogoPet) dialogoPet.close();
      const dialogoInteresse = $("#dialogo-interesse");
      const formularioInteresse = $("#formulario-interesse");
      if (dialogoInteresse && formularioInteresse) {
        formularioInteresse.elements.idPet.value = petSelecionado.id;
        formularioInteresse.elements.nomePet.value = petSelecionado.nome;
        dialogoInteresse.showModal();
      }
      return;
    }

    if (e.target.closest(".abrir-privacidade")) {
      const dialogoPrivacidade = $("#dialogo-privacidade");
      if (dialogoPrivacidade) dialogoPrivacidade.showModal();
    }
  });

  $$(".fechar-dialogo").forEach((botao) => {
    botao.addEventListener("click", (e) => {
      const dialogo = e.target.closest("dialog");
      if (dialogo) dialogo.close();
    });
  });

  const alternarMenu = $(".alternar-menu");
  const navegacao = $("#navegacao");
  if (alternarMenu && navegacao) {
    alternarMenu.addEventListener("click", () => {
      const expandido = alternarMenu.getAttribute("aria-expanded") === "true";
      alternarMenu.setAttribute("aria-expanded", !expandido);
      navegacao.classList.toggle("aberto");
    });
  }
});