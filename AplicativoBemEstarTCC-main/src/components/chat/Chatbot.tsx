import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import FloatingChatButton from './FloatingChatButton';
import ChatModal from './ChatModal';
import { sendMessage } from '../../services/chatService';

export default function Chatbot() {
  const [open, setOpen] = useState(false);

  // onSend precisa devolver string (resposta do bot) ou lançar erro
  const handleSend = async (text: string) => {
    // monta o formato simples esperado pelo backend
    const reply = await sendMessage([{ role: 'user', content: text }]);
    return reply; // ChatModal já trata quando recebe string
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Botão flutuante sempre visível */}
      <FloatingChatButton onPress={() => setOpen(true)} />

      {/* Modal do chat */}
      <ChatModal
        visible={open}
        onClose={() => setOpen(false)}
        onSend={handleSend}
        initialMessages={[
          {
            id: 'hello',
            role: 'assistant',
            content: 'Olá! 👋 Como posso te ajudar hoje?',
          },
        ]}
      />
    </View>
  );
}
