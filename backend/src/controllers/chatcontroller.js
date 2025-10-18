// Controller simples: pega a última msg do usuário e responde.
// (Depois dá pra trocar pelo provedor de IA que vocês escolherem)
export async function postChat(req, res) {
  try {
    const { messages } = req.body || {};
    const lastUser = Array.isArray(messages)
      ? [...messages].reverse().find(m => m.role === 'user')?.content ?? ''
      : '';

    const reply = lastUser
      ? 'Você disse: "${lastUser}". Como posso ajudar mais?'
      : 'Olá! Envie uma pergunta.';

    return res.json({ reply });
  } catch (err) {
    console.error('[chat.controller] error:', err);
    return res.status(500).json({ error: 'internal_error', detail: String(err?.message || err) });
  }
}