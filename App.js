import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useEffect } from 'react';
import { Text, View, ActivityIndicator, Platform } from 'react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import ItensScreen from './src/screens/ItensScreen';
import EntradaScreen from './src/screens/EntradaScreen';
import SaidaScreen from './src/screens/SaidaScreen';
import HistoricoScreen from './src/screens/HistoricoScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import ItemDetalheScreen from './src/screens/ItemDetalheScreen';
import AlterarSenhaScreen from './src/screens/AlterarSenhaScreen';
import ItemFormScreen from './src/screens/ItemFormScreen';
import UsuariosScreen from './src/screens/UsuariosScreen';
import UsuarioFormScreen from './src/screens/UsuarioFormScreen';
import LoginScreen from './src/screens/LoginScreen';
import SemAcessoScreen from './src/screens/SemAcessoScreen';
import AlertasScreen from './src/screens/AlertasScreen';
import MovimentacaoDetalheScreen from './src/screens/MovimentacaoDetalheScreen';
import SobreScreen from './src/screens/SobreScreen';
import AjudaScreen from './src/screens/AjudaScreen';
import DialogoHost from './src/components/DialogoHost';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { configurarNotificacoes, inicializarNotificacoes, escutarNovosAlertas } from './src/services/notificacoes';

// Define como as notificações são exibidas ao iniciar o app.
configurarNotificacoes();

// URLs na web (deep links e botão voltar do navegador). No celular o React Navigation segue sem linking.
const linking = {
  prefixes: [],
  config: {
    screens: {
      Login: 'login',
      SemAcesso: 'sem-acesso',
      Main: {
        path: '',
        screens: {
          Dashboard: 'inicio',
          Itens: 'itens',
          Entrada: 'entrada',
          Saida: 'saida',
          Historico: 'historico',
          Perfil: 'perfil',
        },
      },
      ItemDetalhe: 'item/:itemId',
      ItemForm: 'item-form/:itemId?',
      AlterarSenha: 'alterar-senha',
      Alertas: 'alertas',
      Usuarios: 'usuarios',
      UsuarioForm: 'novo-usuario',
      MovimentacaoDetalhe: 'movimentacao/:movimentacaoId',
      Sobre: 'sobre',
      Ajuda: 'ajuda',
    },
  },
};

// Navegador em pilha raiz: login, abas principais e telas de detalhe.
const Stack = createStackNavigator();
// Navegador de abas inferiores da área logada.
const Tab = createBottomTabNavigator();

// Abas principais: início, itens, entrada, saída, histórico e perfil.
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1E90FF',
        tabBarInactiveTintColor: 'gray',
        headerStyle: { backgroundColor: '#1E90FF' },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>🏠</Text>,
        }}
      />
      <Tab.Screen
        name="Itens"
        component={ItensScreen}
        options={{
          title: 'Itens',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>📦</Text>,
        }}
      />
      <Tab.Screen
        name="Entrada"
        component={EntradaScreen}
        options={{
          title: 'Entrada',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>➕</Text>,
        }}
      />
      <Tab.Screen
        name="Saida"
        component={SaidaScreen}
        options={{
          title: 'Saída',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>➖</Text>,
        }}
      />
      <Tab.Screen
        name="Historico"
        component={HistoricoScreen}
        options={{
          title: 'Histórico',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>📋</Text>,
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={PerfilScreen}
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, size }) => <Text style={{ fontSize: size, color }}>👤</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

// Escolhe as telas conforme a autenticação: login, sem acesso ou área logada.
function Routes() {
  const { usuario, temAcesso, carregando } = useAuth();

  // Com acesso liberado, escuta alertas de estoque baixo criados por outros dispositivos.
  useEffect(() => {
    if (!temAcesso) return undefined;
    inicializarNotificacoes().catch(() => {});
    return escutarNovosAlertas();
  }, [temAcesso]);

  // Aguarda o estado de autenticação antes de decidir qual tela exibir.
  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f5f5' }}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {!usuario ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false, title: 'Entrar' }} />
      ) : !temAcesso ? (
        <Stack.Screen name="SemAcesso" component={SemAcessoScreen} options={{ headerShown: false, title: 'Sem acesso' }} />
      ) : (
        <>
          <Stack.Screen
            name="Main"
            component={MainTabs}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ItemDetalhe"
            component={ItemDetalheScreen}
            options={{ title: 'Detalhes do Item' }}
          />
          <Stack.Screen
            name="AlterarSenha"
            component={AlterarSenhaScreen}
            options={{ title: 'Alterar Senha' }}
          />
          <Stack.Screen name="Alertas" component={AlertasScreen} options={{ title: 'Alertas de Estoque' }} />
          <Stack.Screen name="ItemForm" component={ItemFormScreen} options={{ title: 'Item' }} />
          <Stack.Screen name="Usuarios" component={UsuariosScreen} options={{ title: 'Usuários' }} />
          <Stack.Screen name="MovimentacaoDetalhe" component={MovimentacaoDetalheScreen} options={{ title: 'Detalhes da Movimentação' }} />
          <Stack.Screen name="Sobre" component={SobreScreen} options={{ title: 'Sobre o App' }} />
          <Stack.Screen name="Ajuda" component={AjudaScreen} options={{ title: 'Ajuda' }} />
          <Stack.Screen name="UsuarioForm" component={UsuarioFormScreen} options={{ title: 'Novo Usuário' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

// Componente raiz: provedores de autenticação e navegação e host de diálogos.
export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer linking={Platform.OS === 'web' ? linking : undefined}>
        <StatusBar style="light" />
        <Routes />
        <DialogoHost />
      </NavigationContainer>
    </AuthProvider>
  );
}
