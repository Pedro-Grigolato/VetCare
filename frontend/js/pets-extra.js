(function () {
"use strict";

// Informações de saúde ainda não verificadas: confirmar com o responsável antes de publicar.
const saude = {
  vacinacao: "a confirmar com o responsável",
  castracao: "a confirmar com o responsável"
};

// Animais extras usados pelo site e pelo painel admin (mesmos campos em português do backend).
const petsExtras = [
  {
    id: "extra-thor",
    nome: "Thor",
    especie: "cachorro",
    sexo: "Macho",
    idadeMeses: 8,
    porte: "medio",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Brincalhão", "Curioso", "Energético"],
    historia: "Thor adora correr atrás de bolinhas e fazer amizade com todo mundo que encontra no caminho.",
    necessidades: "Precisa de passeios diários, brinquedos e uma rotina de treino carinhosa.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/dog1.jpg",
    fotos: ["img/pets/dog1.jpg"]
  },

  {
    id: "extra-mel",
    nome: "Mel",
    especie: "cachorro",
    sexo: "Fêmea",
    idadeMeses: 36,
    porte: "pequeno",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Carinhosa", "Calma", "Companheira"],
    historia: "Mel é do tipo que deita no seu pé e fica ali, fazendo companhia o dia inteiro.",
    necessidades: "Gosta de ambientes tranquilos e de rotina previsível.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/dog2.jpg",
    fotos: ["img/pets/dog2.jpg"]
  },

  {
    id: "extra-bob",
    nome: "Bob",
    especie: "cachorro",
    sexo: "Macho",
    idadeMeses: 60,
    porte: "grande",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Leal", "Protetor", "Dócil"],
    historia: "Bob é grandão e gentil, ótimo para quem tem espaço e gosta de caminhadas longas.",
    necessidades: "Espaço para se movimentar e passeios regulares.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/dog3.jpg",
    fotos: ["img/pets/dog3.jpg"]
  },

  {
    id: "extra-pipoca",
    nome: "Pipoca",
    especie: "cachorro",
    sexo: "Fêmea",
    idadeMeses: 132,
    porte: "pequeno",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Tranquila", "Meiga", "Sonhadora"],
    historia: "Pipoca já viveu muita coisa e agora só quer um colinho quentinho para aposentar as aventuras.",
    necessidades: "Acompanhamento veterinário regular e uma caminha confortável.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/dog4.jpg",
    fotos: ["img/pets/dog4.jpg"]
  },

  {
    id: "extra-luna",
    nome: "Luna",
    especie: "gato",
    sexo: "Fêmea",
    idadeMeses: 5,
    porte: "pequeno",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Travessa", "Curiosa", "Ágil"],
    historia: "Luna explora cada cantinho da casa e transforma qualquer barbante em diversão.",
    necessidades: "Arranhadores, brinquedos e janelas protegidas com tela.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/gato1.jpg",
    fotos: ["img/pets/gato1.jpg"]
  },

  {
    id: "extra-simba",
    nome: "Simba",
    especie: "gato",
    sexo: "Macho",
    idadeMeses: 24,
    porte: "medio",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Corajoso", "Sociável", "Dorminhoco"],
    historia: "Simba se dá bem com visitas e adora um raio de sol para tirar a soneca da tarde.",
    necessidades: "Ração de qualidade, caixa de areia limpa e carinho diário.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/gato2.jpg",
    fotos: ["img/pets/gato2.jpg"]
  },

  {
    id: "extra-nina",
    nome: "Nina",
    especie: "gato",
    sexo: "Fêmea",
    idadeMeses: 48,
    porte: "pequeno",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Reservada", "Doce", "Observadora"],
    historia: "Nina leva um tempinho para confiar, mas depois vira a companheira mais fiel do sofá.",
    necessidades: "Paciência na adaptação e um cantinho só dela no início.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/gato3.jpg",
    fotos: ["img/pets/gato3.jpg"]
  },

  {
    id: "extra-tom",
    nome: "Tom",
    especie: "gato",
    sexo: "Macho",
    idadeMeses: 120,
    porte: "medio",
    raca: "Sem raça definida",
    cidade: "Botucatu, SP",
    personalidade: ["Sereno", "Afetuoso", "Experiente"],
    historia: "Tom é um gentleman: ronrona alto, não pede muito e retribui cada carinho em dobro.",
    necessidades: "Check-ups veterinários frequentes e rotina tranquila.",
    saude,
    responsavel: "Responsável a confirmar",
    foto: "img/pets/gato4.jpg",
    fotos: ["img/pets/gato4.jpg"]
  }
];

// Faixa etária no formato do backend (campo "idade" é texto): filhote, adulto ou idoso.
function faixaEtaria(meses) {
  if (meses < 12) return "filhote";
  if (meses < 84) return "adulto";
  return "idoso";
}
petsExtras.forEach((pet) => { pet.idade = faixaEtaria(pet.idadeMeses); });

window.petsExtras = petsExtras;
window.faixaEtaria = faixaEtaria;
})();