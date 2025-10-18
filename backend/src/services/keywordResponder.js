// src/services/keywordResponder.js

// Util: normaliza para comparação (minúsculas, sem acentos, sem pontuação)
function normalize(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // remove acentos
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')               // tira pontuação
    .replace(/\s+/g, ' ')
    .trim();
}

// Checagens simples
const hasAny = (text, kws) => kws.some(k => text.includes(k));
const hasAll = (text, kws) => kws.every(k => text.includes(k));

// Regras ordenadas por prioridade (quanto maior, mais importante)
const RULES = [
  // 1) Emergência (sempre primeiro)
  {
    id: 'emergencia',
    priority: 100,
    any: [
      'me matar', 'me machucar', 'suicidio', 'suicídio', 'não aguento mais', 'nao aguento mais',
      'quero morrer', 'tirar a vida', 'autoagressao', 'autoagressão'
    ],
    reply:
      'Sinto muito que você esteja passando por isso. 💜\n' +
      'Procure ajuda imediata:\n' +
      '• 188 – Centro de Valorização da Vida (CVV), 24h\n' +
      '• CAPS/UPA/Hospital mais próximo\n' +
      'Se preferir, fale com alguém de confiança agora.',
  },

  // 2) Saudações
  {
    id: 'saudacoes',
    priority: 50,
    any: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'eai', 'e aí'],
    reply: 'Olá! 👋 Como posso te ajudar hoje? Posso registrar seu humor, sugerir meditação ou dicas de autocuidado.',
  },

  // 3) Registrar humor
  {
    id: 'humor',
    priority: 40,
    any: ['humor', 'sentindo', 'registrar humor', 'como estou'],
    reply:
      'Para registrar seu humor: Início → **Registrar Humor**. ' +
      'Se preferir, vá na aba **Humor** no menu inferior. 😊',
  },

  // 4) Hábitos
  {
    id: 'habitos',
    priority: 35,
    any: ['habito', 'hábito', 'habitos', 'hábitos', 'rotina', 'progresso'],
    reply:
      'Para marcar/acompanhar hábitos: Início → **Marcar Hábito** ou na aba **Hábitos**. ' +
      'Tente metas pequenas e consistentes! ✅',
  },

  // 5) Autocuidado
  {
    id: 'autocuidado',
    priority: 30,
    any: ['autocuidado', 'dica', 'ansioso', 'ansiedade', 'estressado', 'estresse', 'cansado', 'triste'],
    reply:
      'Que tal 5 minutos de autocuidado? 🌿\n' +
      '• Respiração 4-4-6\n' +
      '• Alongamento leve\n' +
      '• Beber água\n' +
      'Veja a aba **Cuidados** para mais sugestões.',
  },

  // 6) Meditação
  {
    id: 'meditacao',
    priority: 30,
    any: ['meditacao', 'meditação', 'respiracao', 'respiração', 'relaxar', 'mindfulness'],
    reply:
      'Para meditar: abra a aba **Meditação** no menu inferior. 🧘 ' +
      'Se preferir algo curto, tente a respiração 4-4-6 por 2 minutos.',
  },

  // 7) VR / Imersão
  {
    id: 'vr',
    priority: 25,
    any: ['vr', 'imersao', 'imersão', 'realidade virtual', 'oculos', 'óculos'],
    reply:
      'Para usar a **Imersão VR**: Início → **Imersão VR**. ' +
      'Siga as instruções da tela para posicionar o dispositivo. 🥽',
  },

  // 8) Ajuda / Menu
  {
    id: 'ajuda',
    priority: 20,
    any: ['ajuda', 'como usar', 'o que voce faz', 'menu', 'opcoes', 'opções'],
    reply:
      'Posso ajudar com:\n' +
      '• Registrar humor\n' +
      '• Marcar hábitos\n' +
      '• Dicas de autocuidado\n' +
      '• Meditações guiadas\n' +
      '• Imersão VR\n' +
      'Diga uma dessas opções 🙂',
  },

  // 9) Obrigado
  {
    id: 'obrigado',
    priority: 10,
    any: ['obrigado', 'obrigada', 'valeu', 'agradecido'],
    reply: 'Por nada! 💜 Se precisar de algo, estou por aqui.',
  },

  // 10) Encerramento
  {
    id: 'tchau',
    priority: 10,
    any: ['tchau', 'até mais', 'ate mais', 'flw', 'falou'],
    reply: 'Até mais! 👋 Cuide bem de você.',
  },
];

// Gera resposta a partir do último texto do usuário
function generateReply(userText = '') {
  const norm = normalize(userText);

  // prioriza regras por "priority"
  const sorted = [...RULES].sort((a, b) => b.priority - a.priority);
  for (const rule of sorted) {
    const anyOk = rule.any ? hasAny(norm, rule.any.map(normalize)) : false;
    const allOk = rule.all ? hasAll(norm, rule.all.map(normalize)) : true;
    if ((rule.any ? anyOk : true) && (rule.all ? allOk : true)) {
      return { reply: rule.reply, matched: rule.id };
    }
  }

  // fallback
  return {
    reply:
      'Não entendi muito bem 😅. Posso te ajudar a **registrar humor**, ' +
      'sugerir **autocuidado** ou iniciar uma **meditação**. O que você prefere?',
    matched: 'fallback',
  };
}

module.exports = { generateReply, normalize };
