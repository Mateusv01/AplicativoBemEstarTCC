import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  TextInput,
  Text,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Msg = { id: string; role: 'user' | 'assistant'; content: string };

export default function ChatModal({
  visible,
  onClose,
  onSend,
  initialMessages = [],
}: {
  visible: boolean;
  onClose: () => void;
  onSend?: (text: string) => Promise<any> | any;
  initialMessages?: Msg[];
}) {
  const [text, setText] = useState('');
  const [msgs, setMsgs] = useState<Msg[]>(initialMessages);
  const [sending, setSending] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    setMsgs(initialMessages);
  }, [initialMessages, visible]);

  if (!visible) return null;

  const appendAssistant = (content: string) => {
    if (!content) return;
    const bot: Msg = {
      id: String(Date.now() + Math.random()),
      role: 'assistant',
      content,
    };
    setMsgs(prev => [bot, ...prev]);
  };

  const send = async () => {
    const value = text.trim();
    if (!value || sending) return;

    setText('');
    const mine: Msg = { id: String(Date.now()), role: 'user', content: value };
    setMsgs(prev => [mine, ...prev]);

    if (!onSend) return;
    try {
      setSending(true);
      const result = await onSend(value);

      if (typeof result === 'string' && result.trim()) {
        appendAssistant(result.trim());
      } else if (
        result &&
        typeof result === 'object' &&
        typeof result.reply === 'string'
      ) {
        appendAssistant(result.reply.trim());
      }
    } catch (e: any) {
      const msg = e?.message || 'Erro desconhecido';
      appendAssistant(`Erro ao enviar mensagem: ${msg}`);
      console.log('chat error:', msg);
    } finally {
      setSending(false);
    }
  };

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {/* FUNDO: pega o clique e fecha */}
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        android_ripple={{ color: 'transparent' }}
      />

      {/* Envolve o sheet, mas NÃO intercepta toques fora */}
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', android: 'height' })}
        keyboardVerticalOffset={insets.bottom + 8}
        style={styles.sheetContainer}
        pointerEvents="box-none"     // <- chave para não bloquear o fundo
      >
        {/* A folha em si recebe toques normalmente */}
        <View style={[styles.sheet, { paddingBottom: insets.bottom || 8 }]} pointerEvents="auto">
          {/* Header com botão fechar */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Chat de apoio 💬</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={msgs}
            keyExtractor={(m) => m.id}
            contentContainerStyle={{ padding: 16, paddingBottom: 8 }}
            renderItem={({ item }) => (
              <View
                style={[
                  styles.bubble,
                  item.role === 'user' ? styles.bubbleUser : styles.bubbleBot,
                ]}
              >
                <Text style={item.role === 'user' ? styles.textUser : styles.textBot}>
                  {item.content}
                </Text>
              </View>
            )}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            inverted
          />

          <View style={styles.inputRow}>
            <TextInput
              ref={inputRef}
              style={styles.input}
              placeholder={sending ? 'Enviando…' : 'Digite sua mensagem…'}
              placeholderTextColor="#9CA3AF"
              value={text}
              onChangeText={setText}
              returnKeyType="send"
              onSubmitEditing={send}
              blurOnSubmit={false}
              editable={!sending}
              selectionColor="#4F46E5"
            />
            <TouchableOpacity
              onPress={send}
              disabled={sending}
              style={[styles.sendBtn, sending && { opacity: 0.6 }]}
            >
              <Text style={{ color: '#fff', fontWeight: '600' }}>
                {sending ? '...' : 'Enviar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const SHEET_RADIUS = 18;

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10000,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.40)',
    zIndex: 1, // fundo clicável
  },
  sheetContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
    zIndex: 2,           // acima do fundo
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    maxHeight: '80%',
    elevation: 12,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: { fontWeight: '600', fontSize: 16, color: '#111' },
  closeBtn: {
    width: 28, height: 28, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
  },
  closeTxt: { fontSize: 18, color: '#6B7280' },
  bubble: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginVertical: 6,
    maxWidth: '85%',
  },
  bubbleUser: { alignSelf: 'flex-end', backgroundColor: '#4F46E5' },
  bubbleBot: { alignSelf: 'flex-start', backgroundColor: '#F1F5F9' },
  textUser: { color: '#fff' },
  textBot: { color: '#111827' },
  inputRow: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: '#fff',
    color: '#111827',
    opacity: 1,
    fontSize: 16,
  },
  sendBtn: {
    height: 44,
    paddingHorizontal: 14,
    backgroundColor: '#4F46E5',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
