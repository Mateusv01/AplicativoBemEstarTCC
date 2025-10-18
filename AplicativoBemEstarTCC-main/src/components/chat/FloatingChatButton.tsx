import React from 'react';
import { TouchableOpacity, View, StyleSheet, Text } from 'react-native';

export default function FloatingChatButton({ onPress }: { onPress: () => void }) {
  return (
    <View pointerEvents="box-none" style={styles.overlay}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.fab}>
        <Text style={styles.fabTxt}>💬</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  // ocupa a tela toda e fica ACIMA de tudo
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,     // RN
    elevation: 10,    // Android
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 85,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#4b0082ff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10, // sombra/ordem no Android
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    zIndex: 9999,
  },
  fabTxt: { fontSize: 22, color: '#fff' },
});
