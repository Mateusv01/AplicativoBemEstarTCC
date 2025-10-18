// src/services/chatService.ts

export type ChatMessage = { role: 'user' | 'assistant'; content: string };

// ✅ Ajuste a URL conforme seu device:
// - Celular USB + `adb reverse`: 'http://localhost:3000/chat'
// - Emulador Android:            'http://10.0.2.2:3000/chat'
// - Celular Wi-Fi:               'http://SEU_IP_LOCAL:3000/chat'
const BASE_URL = 'http://localhost:3000/chat';

export async function sendMessage(messages: ChatMessage[]): Promise<string> {
  console.log('[chatService] POST', BASE_URL, messages);

  try {
    const res = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.log('[chatService] bad status:', res.status, text);
      throw new Error(`HTTP ${res.status} ${text}`);
    }

    const data: any = await res.json().catch((e: any) => {
      console.log('[chatService] json parse error:', e?.message || e);
      throw new Error('Invalid JSON from server');
    });

    console.log('[chatService] reply:', data);
    return String(data?.reply ?? '');
  } catch (e: any) {
    console.log('[chatService] network/json error:', e?.message || e);
    throw new Error(e?.message || 'Network request failed');
  }
}
