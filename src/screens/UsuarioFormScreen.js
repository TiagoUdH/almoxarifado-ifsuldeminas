import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import FilterTabs from '../components/FilterTabs';
import Button from '../components/Button';
import { criarUsuario, mensagemErroAuth } from '../services/auth';
import { mensagemErro } from '../services/doc';

// Opções de papel de acesso para o novo usuário.
const PAPEIS = [
  { value: 'almoxarife', label: 'Almoxarife' },
  { value: 'admin', label: 'Administrador' },
];

// Somente admin. Formulário de cadastro de novo usuário.
export default function UsuarioFormScreen({ navigation }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [matricula, setMatricula] = useState('');
  const [cargo, setCargo] = useState('');
  const [campus, setCampus] = useState('Muz');
  const [papel, setPapel] = useState('almoxarife');
  const [salvando, setSalvando] = useState(false);

  // Valida os campos e cria o usuário; em sucesso, volta à lista.
  const handleCriar = async () => {
    if (!nome.trim() || !email.trim() || !senha) return alerta('Atenção', 'Preencha nome, e-mail e senha.');
    if (senha.length < 6) return alerta('Atenção', 'A senha deve ter pelo menos 6 caracteres.');

    setSalvando(true);
    try {
      await criarUsuario({ nome, email, senha, matricula, cargo, campus, papel });
      alerta('Usuário criado', 'Informe a senha inicial ao usuário e peça que a altere no primeiro acesso.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (erro) {
      alerta('Não foi possível criar', erro?.code?.startsWith('auth/') ? mensagemErroAuth(erro) : mensagemErro(erro));
    } finally {
      setSalvando(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <FilterTabs options={PAPEIS} value={papel} onChange={setPapel} />
      <View style={styles.form}>
        <FormField label="Nome" placeholder="Nome completo" value={nome} onChangeText={setNome} />
        <FormField
          label="E-mail"
          placeholder="usuario@muz.ifsuldeminas.edu.br"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <FormField label="Senha inicial" placeholder="Mínimo de 6 caracteres" secureTextEntry autoCapitalize="none" value={senha} onChangeText={setSenha} />
        <FormField label="Matrícula" value={matricula} onChangeText={setMatricula} />
        <FormField label="Cargo" value={cargo} onChangeText={setCargo} />
        <FormField label="Campus" value={campus} onChangeText={setCampus} />
        <Button label="Criar usuário" onPress={handleCriar} loading={salvando} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
});
