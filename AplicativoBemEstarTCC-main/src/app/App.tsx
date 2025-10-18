// src/app/App.tsx
import React, { useContext, useEffect } from 'react';
import { SafeAreaView, StyleSheet, View, ActivityIndicator, Text } from 'react-native';
import BottomNav from '../navegation/BottomNav';
import VRScreen from '../screens/VR/VRScreen';
import { AuthProvider, AuthContext } from '../contexts/AuthContext';
import Welcome from '../screens/Welcome/Welcome';
import { configureGoogleSignIn } from '../config/googleConfig';
import Chatbot from '../components/chat/Chatbot';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Define os estados possíveis de navegação
export type AppNavigationState = 'welcome' | 'main' | 'vr';

const AppContent = () => {
  const { user, loading } = useContext(AuthContext);
  const [navigationState, setNavigationState] = React.useState<AppNavigationState>('welcome');

  // Configurar Google SignIn na inicialização
  useEffect(() => {
    configureGoogleSignIn();
  }, []);

  // Automaticamente ir para 'main' se o usuário está autenticado
  useEffect(() => {
    if (user && !loading && navigationState === 'welcome') {
      setNavigationState('main');
    }
  }, [user, loading, navigationState]);

  // Tela de carregamento enquanto o AuthContext inicializa
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4F46E5" />
        <Text style={styles.loadingText}>Carregando...</Text>
      </View>
    );
  }
// Caso não haja usuário autenticado → vai para tela de boas-vindas/login
  if (!user) {
    return <Welcome onLoginSuccess={() => setNavigationState('main')} />;
  }

  // Usuário autenticado → navega entre as telas principais
  if (navigationState === 'main') {
    return (
      <>
        <BottomNav setNavigationState={setNavigationState} />
        {/* Chat flutuante por cima de tudo, apenas na área 'main' */}
        <Chatbot />
      </>
    );
  }

  if (navigationState === 'vr') {
    // Não renderizamos o Chatbot na VR
    return <VRScreen setNavigationState={setNavigationState} />;
  }

  // Fallback
  return (
    <>
      <BottomNav setNavigationState={setNavigationState} />
      <Chatbot />
    </>
  );
};

// Envolve toda a aplicação com os Providers
const App = () => (
  <AuthProvider>
    {/* SafeAreaProvider é necessário para useSafeAreaInsets do ChatModal */}
    <SafeAreaProvider>
      <SafeAreaView style={styles.safeArea}>
        <AppContent />
      </SafeAreaView>
    </SafeAreaProvider>
  </AuthProvider>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 10, color: '#4F46E5', fontSize: 16 },
});

export default App;