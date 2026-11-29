import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import Button from '../components/Button';
import { alterarSenha, mensagemErroAuth } from '../services/auth';

// Formulário para trocar a senha do usuário logado.
export default function AlterarSenhaScreen({ navigation }) {
  const [atual, setAtual] = useState('');
  const [nova, setNova] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Valida os campos e altera a senha; em sucesso, volta à tela anterior.
  const handleSalvar = async () => {
    if (!atual || !nova) return alerta('Atenção', 'Preencha todos os campos.');
    if (nova.length < 6) return alerta('Atenção', 'A nova senha deve ter pelo menos 6 caracteres.');
    if (nova !== confirmacao) return alerta('Atenção', 'A confirmação não confere com a nova senha.');

    setEnviando(true);
    try {
      await alterarSenha(atual, nova);
      alerta('Senha alterada', 'Sua senha foi atualizada com sucesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (erro) {
      const credencialInvalida = ['auth/wrong-password', 'auth/invalid-credential'].includes(erro?.code);
      alerta('Não foi possível alterar', credencialInvalida ? 'A senha atual está incorreta.' : mensagemErroAuth(erro));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        <FormField label="Senha atual" secureTextEntry autoCapitalize="none" value={atual} onChangeText={setAtual} />
        <FormField label="Nova senha" secureTextEntry autoCapitalize="none" value={nova} onChangeText={setNova} />
        <FormField label="Confirmar nova senha" secureTextEntry autoCapitalize="none" value={confirmacao} onChangeText={setConfirmacao} />
        <Button label="Salvar nova senha" onPress={handleSalvar} loading={enviando} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
});
