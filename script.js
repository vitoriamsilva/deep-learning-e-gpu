

const CASAS = ['cs','c1','c2','c3','c4','c5','c6','c7','c8','c9','c10','c11','c12','c13','c14','c15','c16','c17','c18','c19','c20','c21','c22','c-treino'];
const TOTAL = CASAS.length - 1;

const TIPO_CASA = {
  0:'start', 1:'normal', 2:'easy', 3:'special', 4:'hard', 5:'normal',
  6:'trap', 7:'trap', 8:'normal', 9:'normal', 10:'trap', 11:'normal',
  12:'hard', 13:'normal', 14:'boost', 15:'normal', 16:'trap', 17:'normal',
  18:'easy', 19:'easy', 20:'easy', 21:'hard', 22:'hard', 23:'end',
};

const EFEITO = {
  6:  { tipo: 'voltar', casas: 3 },
  7:  { tipo: 'voltar', casas: 2 },
  10: { tipo: 'voltar', casas: 2 },
  14: { tipo: 'bonus',  casas: 2, pular: 1 },
  16: { tipo: 'voltar', casas: 4 },
};

const PERGUNTAS = {
  easy: [
    { pergunta: 'Em deep learning, como se chamam estrturas matematicas multidimensionais que organizam os dados?', opcoes: ['Tensores','Matrizes de pixels','Hardware deques'], correta: 0 },
    { pergunta: 'Dê um exemplo de hiperparâmetro ajustável em uma rede neural?', opcoes: ['Número de gpus','Taxa de aprendizado ','Tamanho do dataset','Tensão elétrica'], correta: 1 },
    { pergunta: 'O que são tensores no contexto de deep learning?', opcoes: ['Vetores aleatórios','Matrizes de dados','Gráficos de acurácia','Códigos-fonte'], correta: 1 },
    { pergunta: 'Qual a principal objetivo de realizar a normalização de dados em um pipeline de IA?', opcoes: ['Aumentar a GPU','Padronizar os dados','Criar mais camadas','Reduzir o modelo'], correta: 1 },
    { pergunta: 'O que acontece em uma GPU overclock?', opcoes: ['Diminui a GPU','Aumenta o clock','Desativa núcleos','Reseta o sistema'], correta: 1 },
  ],
  hard: [
    { pergunta: 'O que é o problema do Vanishing Gradient?', opcoes: ['Quando o modelo possui dados','Gradientes explodem','Quando as gradiantes ficam muito pequenas','Quando a rede possui muitas camadas'], correta: 2 },
    { pergunta: 'Explique o conceito de Transfer Learning?', opcoes: ['Treinar um modelo totalmente do zero','Utiizar um modelo pré-treino e adaptálo','Copiar diretamente os resultados dados','Determinar somente o uso da GPU'], correta: 1 },
    { pergunta: 'O que é exploding gradient?', opcoes: ['Quando o modelo aprende muito devagar','Quando a dataset é muito pequena','Quando a muito ruido nos dados','Quando a gradientes ficam muitos grandes '], correta: 3 },
    { pergunta: 'Qual a principal vantagem de usar GPU no treinamento de redes neurais profundas?', opcoes: ['Reduz o tamanho do modelo','Permite executar muitos cálculos simultaneamente','Remove anecessidade de dados','Elimina o uso de algoritmos de otimização'], correta: 1 },
  ],
  special: [
    { pergunta: 'O que faz o hiperparâmetro learning rate?', opcoes: ['Controla o tamanho do passo na otimização','Define o número de camadas','Controla o dropout','Define o batch size'], correta: 0 },
  ],
};


let jogadores = [
  { nome: 'Jogador 1', emoji: '🤖', pos: 0, pulando: 0 },
  { nome: 'Jogador 2', emoji: '👾', pos: 0, pulando: 0 },
];
let turnoAtual = 0;
let dadoRolando = false;
let aguardandoModal = false;
let perguntaAtual = null;
let ultimoResultadoDado = 0;

window.onload = () => {
  renderTokens();
  atualizarPainel();
};


function renderTokens() {
  document.querySelectorAll('.tokens').forEach(t => t.innerHTML = '');
  jogadores.forEach((j, i) => {
    const el = document.getElementById(CASAS[j.pos]);
    if (!el) return;
    const tok = el.querySelector('.tokens');
    if (!tok) return;
    const span = document.createElement('span');
    span.className = `token token-p${i+1}`;
    span.textContent = j.emoji;
    tok.appendChild(span);
  });
}


function atualizarPainel() {
  const j = jogadores[turnoAtual];
  jogadores.forEach((jg, i) => {
    document.getElementById(`pos-p${i+1}`).textContent =
      jg.pos === 0 ? 'Partida' : jg.pos === TOTAL ? 'FIM! 🏆' : `Casa ${jg.pos}`;
    document.getElementById(`badge-p${i+1}`).style.display = turnoAtual === i ? 'block' : 'none';
    document.getElementById(`card-p${i+1}`).classList.toggle('ativo', turnoAtual === i);
  });

  
  if (j.pulando > 0) {
    mostrarMensagem(`⏸️ ${j.emoji} ${j.nome} perde esta rodada! Clique em Rolar para confirmar.`);
  }
}


function rolarDado() {
  if (dadoRolando || aguardandoModal) return;

  const j = jogadores[turnoAtual];

  
  if (j.pulando > 0) {
    j.pulando--;
    mostrarMensagem(`⏸️ ${j.emoji} ${j.nome} perdeu a rodada!`);
    setTimeout(proximoTurno, 1200);
    return;
  }

  dadoRolando = true;
  document.getElementById('btn-dado').disabled = true;

  const resultado = Math.floor(Math.random() * 6) + 1;
  ultimoResultadoDado = resultado;

  
  const dado = document.getElementById('dado');
  dado.classList.add('rolando');
  let contador = 0;
  const intervalo = setInterval(() => {
    mostrarFace(Math.floor(Math.random() * 6) + 1);
    contador++;
    if (contador >= 10) {
      clearInterval(intervalo);
      mostrarFace(resultado);
      dado.classList.remove('rolando');

      
      if (resultado === 6) {
        document.getElementById('resultado-dado').innerHTML =
          `${j.emoji} tirou <strong style="color:var(--amarelo);font-size:1.1rem">6 🎉 Joga de novo!</strong>`;
      } else {
        document.getElementById('resultado-dado').textContent = `${j.emoji} tirou ${resultado}`;
      }

      dadoRolando = false;
      document.getElementById('btn-dado').disabled = false;
      moverJogador(resultado);
    }
  }, 80);
}


function mostrarFace(num) {
  const rotacoes = {
    1: 'rotateX(0deg) rotateY(0deg)',
    2: 'rotateX(0deg) rotateY(-90deg)',
    3: 'rotateX(-90deg) rotateY(0deg)',
    4: 'rotateX(90deg) rotateY(0deg)',
    5: 'rotateX(0deg) rotateY(90deg)',
    6: 'rotateY(180deg) rotateX(0deg)',
  };
  document.getElementById('dado').style.transform = rotacoes[num];
}


function moverJogador(casas) {
  const j = jogadores[turnoAtual];
  let passo = 0;
  const intervalo = setInterval(() => {
    passo++;
    j.pos = Math.min(j.pos + 1, TOTAL);
    renderTokens();
    if (passo >= casas || j.pos >= TOTAL) {
      clearInterval(intervalo);
      verificarCasa();
    }
  }, 300);
}


function verificarCasa() {
  const j = jogadores[turnoAtual];
  const tipo = TIPO_CASA[j.pos];
  const efeito = EFEITO[j.pos];

  if (j.pos >= TOTAL) { mostrarVitoria(j); return; }


  if (efeito && efeito.tipo === 'voltar') {
    setTimeout(() => {
      mostrarMensagem(`💀 ${j.nome} voltou ${efeito.casas} casa${efeito.casas > 1 ? 's' : ''}!`);
      j.pos = Math.max(0, j.pos - efeito.casas);
      renderTokens();
      atualizarPainel();
      setTimeout(decidirProximoTurno, 1500);
    }, 400);
    return;
  }

  
  if (efeito && efeito.tipo === 'bonus') {
    setTimeout(() => {
      mostrarMensagem(`🚀 ${j.nome} avançou ${efeito.casas} casas! Mas perde ${efeito.pular} rodada(s)!`);
      j.pos = Math.min(TOTAL, j.pos + efeito.casas);
      j.pulando = efeito.pular;
      renderTokens();
      atualizarPainel();
      setTimeout(decidirProximoTurno, 1500);
    }, 400);
    return;
  }

  
  if (tipo === 'easy' || tipo === 'hard' || tipo === 'special') {
    setTimeout(() => abrirModal(tipo), 400);
    return;
  }

  
  setTimeout(decidirProximoTurno, 600);
}


function decidirProximoTurno() {
  if (ultimoResultadoDado === 6) {
    
    mostrarMensagem(`🎲 ${jogadores[turnoAtual].emoji} ${jogadores[turnoAtual].nome} tirou 6 — joga de novo!`);
    ultimoResultadoDado = 0; 
  } else {
    proximoTurno();
  }
}


function abrirModal(tipo) {
  aguardandoModal = true;
  const banco = PERGUNTAS[tipo] || PERGUNTAS.easy;
  perguntaAtual = banco[Math.floor(Math.random() * banco.length)];

  const nomes = { easy: '❓ Pergunta Fácil', hard: '🔥 Pergunta Difícil', special: '⚙️ Especial' };
  document.getElementById('modal-tipo').textContent = nomes[tipo] || '❓';
  document.getElementById('modal-pergunta').textContent = perguntaAtual.pergunta;
  document.getElementById('modal-feedback').textContent = '';
  document.getElementById('modal-feedback').className = 'modal-feedback';
  document.getElementById('modal-btn').style.display = 'none';

  const opcoesEl = document.getElementById('modal-opcoes');
  opcoesEl.innerHTML = '';
  perguntaAtual.opcoes.forEach((op, i) => {
    const btn = document.createElement('button');
    btn.className = 'opcao-btn';
    btn.textContent = op;
    btn.onclick = () => responder(i);
    opcoesEl.appendChild(btn);
  });

  document.getElementById('modal').style.display = 'flex';
}


function responder(idx) {
  const j = jogadores[turnoAtual];
  const correta = idx === perguntaAtual.correta;
  const feedback = document.getElementById('modal-feedback');

  
  document.querySelectorAll('.opcao-btn').forEach((btn, i) => {
    btn.disabled = true;
    if (i === perguntaAtual.correta) btn.classList.add('correta');
    else if (i === idx && !correta) btn.classList.add('errada');
  });

  if (correta) {
    feedback.textContent = `✅ Correto! ${j.nome} permanece na casa!`;
    feedback.className = 'modal-feedback acerto';
    renderTokens();
    atualizarPainel();
  }
   else {
    
    feedback.textContent = `❌ Errado! ${j.nome} perde a próxima rodada!`;
    feedback.className = 'modal-feedback erro';
    j.pulando = 1; 
    atualizarPainel();
  }

  document.getElementById('modal-btn').style.display = 'block';
}


function fecharModal() {
  document.getElementById('modal').style.display = 'none';
  aguardandoModal = false;
  perguntaAtual = null;

  const j = jogadores[turnoAtual];
  if (j.pos >= TOTAL) { mostrarVitoria(j); return; }

  decidirProximoTurno();
}


function proximoTurno() {
  turnoAtual = turnoAtual === 0 ? 1 : 0;
  ultimoResultadoDado = 0;
  document.getElementById('resultado-dado').textContent = '';
  atualizarPainel();
}

function mostrarVitoria(j) {
  document.getElementById('modal-tipo').textContent = '🏆 FIM DE JOGO!';
  document.getElementById('modal-pergunta').textContent = `${j.emoji} ${j.nome} venceu!`;
  document.getElementById('modal-opcoes').innerHTML = '';
  document.getElementById('modal-feedback').textContent = 'Treinamento concluído! Estado da Arte alcançado!';
  document.getElementById('modal-feedback').className = 'modal-feedback acerto';
  document.getElementById('modal-btn').textContent = '🔄 Jogar Novamente';
  document.getElementById('modal-btn').onclick = () => location.reload();
  document.getElementById('modal-btn').style.display = 'block';
  document.getElementById('modal').style.display = 'flex';
}

function mostrarMensagem(txt) {
  document.getElementById('resultado-dado').innerHTML = txt;
}