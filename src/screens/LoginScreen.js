import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { login, mensagemErroAuth } from '../services/auth';

// Tela de login por e-mail e senha.
export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Valida os campos e autentica; em caso de falha, exibe o motivo.
  const handleEntrar = async () => {
    if (!email.trim() || !senha) {
      alerta('Atenção', 'Informe e-mail e senha.');
      return;
    }
    setEnviando(true);
    try {
      await login(email, senha);
      // A navegação acontece sozinha: o AuthProvider detecta o login.
    } catch (erro) {
      alerta('Não foi possível entrar', mensagemErroAuth(erro));
      setEnviando(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.titulo}>IFSulDeMinas - Campus Muz</Text>
          <Text style={styles.subtitulo}>Almoxarifado</Text>
        </View>

        <View style={styles.form}>
          <FormField
            label="E-mail"
            placeholder="seu.email@muz.ifsuldeminas.edu.br"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="username"
            value={email}
            onChangeText={setEmail}
          />
          <FormField
            label="Senha"
            placeholder="Sua senha"
            secureTextEntry
            autoCapitalize="none"
            textContentType="password"
            value={senha}
            onChangeText={setSenha}
            onSubmitEditing={handleEntrar}
          />
          <Button label="Entrar" onPress={handleEntrar} loading={enviando} style={{ marginTop: 10 }} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  content: { flexGrow: 1, justifyContent: 'center' },
  header: { backgroundColor: '#1E90FF', padding: 30, alignItems: 'center', marginBottom: 20 },
  titulo: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  subtitulo: { color: '#fff', fontSize: 14, marginTop: 4 },
  form: { padding: 20 },
});
