(function () {
  "use strict";

  // Campos dos animais seguem o backend (PetRequestDTO / PetResponseDTO):
  // nome, idade, especie, raca, porte, status, foto
  // + campos extras do site: sexo, idadeMeses, cidade, historia
  const CHAVE = "vetcare-admin-animais-v2";
  const STATUS = { disponivel: "Disponível", processo: "Em processo", adotado: "Adotado", inativo: "Inativo" };
  const PORTE = { pequeno: "Pequeno", medio: "Médio", grande: "Grande" };
  const ESPECIE = { cachorro: "Cachorro", gato: "Gato" };
  const $ = (seletor) => document.querySelector(seletor);
  const faixaEtaria = window.faixaEtaria;

  const base = (window.petsExtras || []).map((p) => ({
    id: p.id, nome: p.nome, especie: p.especie, sexo: p.sexo, idade: p.idade, idadeMeses: p.idadeMeses,
    porte: p.porte, raca: p.raca, cidade: p.cidade, historia: p.historia, foto: p.foto, status: "disponivel",
  }));

  let pets = carregar();
  let filtro = "todos", termo = "", idEmEdicao = null;
  let visao = "animais", filtroInteressados = "todos", termoInteressados = "";

  function carregar() {
    let salvos = null;
    try { salvos = JSON.parse(localStorage.getItem(CHAVE)); } catch (e) {}
    if (!Array.isArray(salvos)) return base.map((p) => ({ ...p }));
    // Fotos dos animais do site vêm sempre de pets-extra.js, para admin e site ficarem iguais.
    // Só fotos enviadas pelo próprio admin (data:) são mantidas.
    const porId = new Map(base.map((p) => [p.id, p]));
    salvos.forEach((p) => {
      const original = porId.get(p.id);
      if (original && !String(p.foto).startsWith("data:")) p.foto = original.foto;
    });
    base.forEach((original) => { if (!salvos.some((p) => p.id === original.id)) salvos.push({ ...original }); });
    return salvos;
  }
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(pets)); }
    catch (e) { avisar("Não foi possível salvar neste navegador."); }
  }

  const normalizar = (texto) => String(texto).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const escapar = (texto) => String(texto ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const textoIdade = (meses) => (meses < 12
    ? `${meses} ${meses === 1 ? "mês" : "meses"}`
    : `${Math.floor(meses / 12)} ${Math.floor(meses / 12) === 1 ? "ano" : "anos"}`);

  function avisar(mensagem) {
    const aviso = $("#aviso"); aviso.textContent = mensagem; aviso.hidden = false;
    clearTimeout(avisar.temporizador); avisar.temporizador = setTimeout(() => (aviso.hidden = true), 2600);
  }

  function renderizar() {
    const lista = pets.filter((p) => (filtro === "todos" || p.status === filtro) &&
      (!termo || normalizar(p.nome).includes(termo) || normalizar(p.raca).includes(termo)));
    $("#linhas").innerHTML = lista.map((p) => `
      <tr class="${p.status === "inativo" ? "inativo" : ""}">
        <td><img class="miniatura" src="${escapar(p.foto)}" alt="Foto de ${escapar(p.nome)}" /></td>
        <td class="nome">${escapar(p.nome)}</td>
        <td>${ESPECIE[p.especie] || ""}</td>
        <td>${textoIdade(p.idadeMeses)}</td>
        <td>${PORTE[p.porte] || ""}</td>
        <td><span class="selo ${p.status}">${STATUS[p.status]}</span></td>
        <td class="col-acoes"><div class="icones">
          <button class="botao-icone-adm" data-acao="ver" data-id="${escapar(p.id)}" title="Ver" aria-label="Ver ${escapar(p.nome)}">👁</button>
          <button class="botao-icone-adm" data-acao="editar" data-id="${escapar(p.id)}" title="Editar" aria-label="Editar ${escapar(p.nome)}">✎</button>
          <button class="botao-icone-adm" data-acao="alternar" data-id="${escapar(p.id)}" title="${p.status === "inativo" ? "Reativar" : "Inativar"}" aria-label="${p.status === "inativo" ? "Reativar" : "Inativar"} ${escapar(p.nome)}">${p.status === "inativo" ? "↺" : "⏻"}</button>
        </div></td>
      </tr>`).join("");
    $("#vazio").hidden = lista.length > 0;
    $("#contagem").textContent = `${lista.length} ${lista.length === 1 ? "animal" : "animais"}`;
  }

  function abrirDetalhes(p) {
    $("#corpo-ver").innerHTML = `
      <img class="ver-foto" src="${escapar(p.foto)}" alt="Foto de ${escapar(p.nome)}" />
      <div class="ver-corpo">
        <h2 id="nome-ver">${escapar(p.nome)}</h2>
        <span class="selo ${p.status}">${STATUS[p.status]}</span>
        <dl>
          <div><dt>Espécie</dt><dd>${ESPECIE[p.especie]}</dd></div>
          <div><dt>Sexo</dt><dd>${escapar(p.sexo)}</dd></div>
          <div><dt>Idade</dt><dd>${textoIdade(p.idadeMeses)}</dd></div>
          <div><dt>Porte</dt><dd>${PORTE[p.porte]}</dd></div>
          <div><dt>Raça</dt><dd>${escapar(p.raca)}</dd></div>
          <div><dt>Cidade</dt><dd>${escapar(p.cidade)}</dd></div>
        </dl>
        <p>${escapar(p.historia)}</p>
      </div>`;
    $("#dialogo-ver").showModal();
  }

  function abrirFormulario(p) {
    const f = $("#formulario-pet");
    f.reset(); $("#erro-formulario").hidden = true;
    idEmEdicao = p ? p.id : null;
    $("#titulo-formulario").textContent = p ? `Editar ${p.nome}` : "Novo animal";
    if (p) {
      const emAnos = p.idadeMeses >= 12 && p.idadeMeses % 12 === 0;
      f.nome.value = p.nome; f.especie.value = p.especie; f.sexo.value = p.sexo; f.porte.value = p.porte;
      f.quantidade.value = emAnos ? p.idadeMeses / 12 : p.idadeMeses; f.unidade.value = emAnos ? "anos" : "meses";
      f.raca.value = p.raca; f.cidade.value = p.cidade; f.status.value = p.status; f.historia.value = p.historia;
    }
    $("#dialogo-formulario").showModal();
  }

  const lerArquivo = (arquivo) => new Promise((ok, erro) => {
    const leitor = new FileReader(); leitor.onload = () => ok(leitor.result); leitor.onerror = erro; leitor.readAsDataURL(arquivo);
  });

  async function enviarFormulario(e) {
    e.preventDefault();
    const f = e.target, erro = $("#erro-formulario");
    const nome = f.nome.value.trim(), quantidade = Number(f.quantidade.value);
    if (nome.length < 2) return falhar("Informe o nome do animal.");
    if (f.quantidade.value === "" || !(quantidade >= 0)) return falhar("Informe uma idade válida.");
    function falhar(mensagem) { erro.textContent = mensagem; erro.hidden = false; }

    const antigo = pets.find((p) => p.id === idEmEdicao);
    let foto = antigo ? antigo.foto : (f.especie.value === "gato" ? "img/pets/gato1.jpg" : "img/pets/dog1.jpg");
    const arquivo = f.foto.files[0];
    if (arquivo) {
      if (arquivo.size > 1.5 * 1024 * 1024) return falhar("A foto deve ter até 1,5 MB.");
      try { foto = await lerArquivo(arquivo); } catch (x) { return falhar("Não foi possível ler a foto."); }
    }
    const idadeMeses = f.unidade.value === "anos" ? Math.round(quantidade * 12) : Math.round(quantidade);
    const dados = {
      nome, especie: f.especie.value, sexo: f.sexo.value, porte: f.porte.value,
      idadeMeses, idade: faixaEtaria(idadeMeses),
      raca: f.raca.value.trim() || "Sem raça definida", cidade: f.cidade.value.trim(),
      status: f.status.value, historia: f.historia.value.trim(), foto,
    };
    if (antigo) Object.assign(antigo, dados);
    else pets.unshift({ id: "adm-" + Date.now(), ...dados });
    salvar(); renderizar();
    $("#dialogo-formulario").close();
    avisar(antigo ? "Animal atualizado." : "Animal cadastrado.");
  }

  $("#linhas").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-acao]"); if (!botao) return;
    const p = pets.find((x) => x.id === botao.dataset.id); if (!p) return;
    if (botao.dataset.acao === "ver") abrirDetalhes(p);
    if (botao.dataset.acao === "editar") abrirFormulario(p);
    if (botao.dataset.acao === "alternar") {
      p.status = p.status === "inativo" ? "disponivel" : "inativo";
      salvar(); renderizar(); avisar(p.status === "inativo" ? `${p.nome} inativado.` : `${p.nome} reativado.`);
    }
  });
  $("#abas").addEventListener("click", (e) => {
    const botao = e.target.closest("button"); if (!botao) return;
    filtro = botao.dataset.status;
    document.querySelectorAll("#abas button").forEach((x) => x.classList.toggle("ativo", x === botao));
    renderizar();
  });
  $("#busca").addEventListener("input", (e) => {
    if (visao === "animais") { termo = normalizar(e.target.value); renderizar(); }
    else { termoInteressados = normalizar(e.target.value); renderizarInteressados(); }
  });
  $("#novo-pet").addEventListener("click", () => abrirFormulario(null));
  $("#formulario-pet").addEventListener("submit", enviarFormulario);
  document.querySelectorAll("dialog").forEach((d) => {
    d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-fechar]")) d.close(); });
  });

  /* ---------------- Interessados ---------------- */
  const CHAVE_INTERESSADOS = "vetcare-admin-interessados";
  const STATUS_INTERESSADO = { novo: "Novo", contato: "Em contato", visita: "Visita agendada", aprovado: "Aprovado", recusado: "Recusado" };

  // Exemplos fictícios (e-mails em example.com, telefones fora de uso) com os mesmos campos do formulário do site.
  const interessadosBase = [
    { id: "l1", nome: "Ana Beatriz Souza", email: "ana.souza@example.com", telefone: "(14) 90000-0001", cidade: "Botucatu", estado: "SP", moradia: "Casa", outrosAnimais: "Não", experiencia: "Sim", idPet: "extra-thor", data: "2026-11-22", status: "novo", motivo: "Sempre quis um cachorro e agora tenho quintal e tempo para passeios diários." },
    { id: "l2", nome: "Carlos Eduardo Lima", email: "carlos.lima@example.com", telefone: "(14) 90000-0002", cidade: "Botucatu", estado: "SP", moradia: "Apartamento", outrosAnimais: "Sim", experiencia: "Sim", idPet: "extra-luna", data: "2026-11-21", status: "contato", motivo: "Já tenho um gato adulto e quero uma companhia para ele. A varanda é protegida com tela." },
    { id: "l3", nome: "Mariana Ribeiro", email: "mariana.ribeiro@example.com", telefone: "(14) 90000-0003", cidade: "Lençóis Paulista", estado: "SP", moradia: "Casa", outrosAnimais: "Não", experiencia: "Não", idPet: "extra-mel", data: "2026-11-20", status: "visita", motivo: "Moro com meus pais, que também apoiam a adoção. Procuro uma cachorrinha calma." },
    { id: "l4", nome: "João Pedro Alves", email: "joao.alves@example.com", telefone: "(14) 90000-0004", cidade: "São Manuel", estado: "SP", moradia: "Sítio / chácara", outrosAnimais: "Sim", experiencia: "Sim", idPet: "extra-bob", data: "2026-11-18", status: "aprovado", motivo: "Tenho espaço de sobra e já criei cachorros grandes. Quero dar um lar para o Bob." },
    { id: "l5", nome: "Fernanda Costa", email: "fernanda.costa@example.com", telefone: "(14) 90000-0005", cidade: "Botucatu", estado: "SP", moradia: "Apartamento", outrosAnimais: "Não", experiencia: "Sim", idPet: "extra-tom", data: "2026-11-17", status: "recusado", motivo: "Quero adotar um gatinho idoso para fazer companhia no home office." },
    { id: "l6", nome: "Rafael Martins", email: "rafael.martins@example.com", telefone: "(14) 90000-0006", cidade: "Avaré", estado: "SP", moradia: "Casa", outrosAnimais: "Não", experiencia: "Não", idPet: "extra-pipoca", data: "2026-11-23", status: "novo", motivo: "Procuro um cão idoso e tranquilo para fazer companhia à minha avó." },
  ];

  let interessados = carregarInteressados();
  function carregarInteressados() {
    let salvos = {};
    try { salvos = JSON.parse(localStorage.getItem(CHAVE_INTERESSADOS)) || {}; } catch (e) {}
    return interessadosBase.map((i) => ({ ...i, status: salvos[i.id] || i.status }));
  }
  function salvarInteressados() {
    const mapa = {}; interessados.forEach((i) => (mapa[i.id] = i.status));
    try { localStorage.setItem(CHAVE_INTERESSADOS, JSON.stringify(mapa)); }
    catch (e) { avisar("Não foi possível salvar neste navegador."); }
  }
  const iniciais = (nome) => nome.split(/\s+/).filter(Boolean).slice(0, 2).map((palavra) => palavra[0]).join("").toUpperCase();
  const formatarData = (iso) => { const [ano, mes, dia] = iso.split("-"); return `${dia}/${mes}/${ano}`; };
  const petDoInteressado = (i) => pets.find((p) => p.id === i.idPet);
  const opcoesStatus = (atual) => Object.entries(STATUS_INTERESSADO)
    .map(([chave, rotulo]) => `<option value="${chave}"${chave === atual ? " selected" : ""}>${rotulo}</option>`).join("");

  function renderizarInteressados() {
    const lista = interessados.filter((i) => {
      const p = petDoInteressado(i);
      return (filtroInteressados === "todos" || i.status === filtroInteressados) &&
        (!termoInteressados || [i.nome, i.email, i.cidade, p ? p.nome : ""].some((t) => normalizar(t).includes(termoInteressados)));
    });
    $("#linhas-interessados").innerHTML = lista.map((i) => {
      const p = petDoInteressado(i);
      return `<tr>
        <td><div class="pessoa"><span class="avatar" aria-hidden="true">${escapar(iniciais(i.nome))}</span><div><span class="nome">${escapar(i.nome)}</span><small>${escapar(i.email)}</small></div></div></td>
        <td>${p ? `<div class="pet-mini"><img class="miniatura" src="${escapar(p.foto)}" alt="Foto de ${escapar(p.nome)}" /><div><span class="nome">${escapar(p.nome)}</span><small>${ESPECIE[p.especie]} · ${textoIdade(p.idadeMeses)}</small></div></div>` : "—"}</td>
        <td>${escapar(i.telefone)}</td>
        <td>${escapar(i.cidade)}/${escapar(i.estado)}</td>
        <td>${formatarData(i.data)}</td>
        <td><select class="seletor-status ${i.status}" data-interessado-status="${i.id}" aria-label="Andamento de ${escapar(i.nome)}">${opcoesStatus(i.status)}</select></td>
        <td class="col-acoes"><div class="icones"><button class="botao-icone-adm" data-interessado-ver="${i.id}" title="Ver detalhes" aria-label="Ver detalhes de ${escapar(i.nome)}">👁</button></div></td>
      </tr>`;
    }).join("");
    $("#interessados-vazio").hidden = lista.length > 0;
    $("#contagem-interessados").textContent = `${lista.length} ${lista.length === 1 ? "pedido" : "pedidos"}`;
    const novos = interessados.filter((i) => i.status === "novo").length;
    const selo = $("#interessados-novos"); selo.textContent = novos; selo.hidden = novos === 0;
    document.querySelectorAll("#abas-interessados button").forEach((botao) => {
      const chave = botao.dataset.status, total = chave === "todos" ? interessados.length : interessados.filter((i) => i.status === chave).length;
      botao.textContent = `${botao.textContent.replace(/ \(\d+\)$/, "")} (${total})`;
    });
  }

  function abrirInteressado(i) {
    const p = petDoInteressado(i);
    $("#corpo-interessado").innerHTML = `
      <div class="interessado-cabecalho"><span class="avatar" aria-hidden="true">${escapar(iniciais(i.nome))}</span><div><h2 id="nome-interessado">${escapar(i.nome)}</h2><small>Pedido em ${formatarData(i.data)}</small></div></div>
      <div class="interessado-corpo">
        <dl>
          <div><dt>E-mail</dt><dd><a href="mailto:${escapar(i.email)}">${escapar(i.email)}</a></dd></div>
          <div><dt>Telefone</dt><dd><a href="tel:${escapar(i.telefone.replace(/[^\d+]/g, ""))}">${escapar(i.telefone)}</a></dd></div>
          <div><dt>Cidade</dt><dd>${escapar(i.cidade)}/${escapar(i.estado)}</dd></div>
          <div><dt>Tipo de residência</dt><dd>${escapar(i.moradia)}</dd></div>
          <div><dt>Possui outros animais?</dt><dd>${escapar(i.outrosAnimais)}</dd></div>
          <div><dt>Já teve animais?</dt><dd>${escapar(i.experiencia)}</dd></div>
        </dl>
        <h3>Pet de interesse</h3>
        ${p ? `<div class="interessado-pet"><img src="${escapar(p.foto)}" alt="Foto de ${escapar(p.nome)}" /><div><strong>${escapar(p.nome)}</strong><br><small>${ESPECIE[p.especie]} · ${textoIdade(p.idadeMeses)} · ${PORTE[p.porte]} porte · ${STATUS[p.status]}</small></div></div>` : "<p>Animal não encontrado.</p>"}
        <h3>Por que quer adotar</h3>
        <p>${escapar(i.motivo)}</p>
        <div class="interessado-status"><label for="seletor-status-interessado">Andamento</label>
          <select id="seletor-status-interessado" data-interessado-status="${i.id}">${opcoesStatus(i.status)}</select></div>
      </div>`;
    $("#dialogo-interessado").showModal();
  }

  function definirStatusInteressado(id, valor) {
    const i = interessados.find((x) => x.id === id); if (!i) return;
    i.status = valor; salvarInteressados(); renderizarInteressados();
    avisar(`${i.nome}: ${STATUS_INTERESSADO[valor]}.`);
  }
  document.addEventListener("change", (e) => {
    const seletor = e.target.closest("[data-interessado-status]");
    if (seletor && seletor.tagName === "SELECT") definirStatusInteressado(seletor.dataset.interessadoStatus, seletor.value);
  });
  $("#linhas-interessados").addEventListener("click", (e) => {
    const botao = e.target.closest("[data-interessado-ver]"); if (!botao) return;
    const i = interessados.find((x) => x.id === botao.dataset.interessadoVer); if (i) abrirInteressado(i);
  });
  $("#abas-interessados").addEventListener("click", (e) => {
    const botao = e.target.closest("button"); if (!botao) return;
    filtroInteressados = botao.dataset.status;
    document.querySelectorAll("#abas-interessados button").forEach((x) => x.classList.toggle("ativo", x === botao));
    renderizarInteressados();
  });

  function mostrarVisao(nome) {
    visao = nome;
    $("#visao-animais").hidden = nome !== "animais";
    $("#visao-interessados").hidden = nome !== "interessados";
    document.querySelectorAll(".adm-sub [data-visao]").forEach((b) => b.classList.toggle("atual", b.dataset.visao === nome));
    const busca = $("#busca");
    busca.placeholder = nome === "animais" ? "Buscar animal..." : "Buscar interessado...";
    busca.setAttribute("aria-label", busca.placeholder.replace("...", ""));
    busca.value = nome === "animais" ? termo : termoInteressados;
    try { history.replaceState(null, "", nome === "animais" ? location.pathname : "#interessados"); } catch (e) {}
  }
  document.querySelectorAll(".adm-sub [data-visao]").forEach((b) => b.addEventListener("click", () => mostrarVisao(b.dataset.visao)));

  renderizar();
  renderizarInteressados();
  if (location.hash === "#interessados") mostrarVisao("interessados");
})();
