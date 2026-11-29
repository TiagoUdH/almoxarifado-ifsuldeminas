import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { alerta } from '../utils/dialogo';
import Button from '../components/Button';
import Estado from '../components/Estado';
import { useAuth } from '../context/AuthContext';
import { useObservado } from '../hooks/useObservado';
import { observarUsuarios, atualizarUsuario } from '../services/auth';
import { mensagemErro } from '../services/doc';
import { ROTULO_PAPEL } from '../utils/texto';

// Somente admin. Lista usuários e permite trocar papel e ativar/desativar.
export default function UsuariosScreen({ navigation }) {
  const { usuario } = useAuth();
  const { dados: usuarios, carregando, erro } = useObservado((cb, onErr) => observarUsuarios(cb, onErr), []);

  // Aplica a alteração ao usuário e confirma o resultado.
  const alterar = async (u, campos) => {
    try {
      await atualizarUsuario(u.id, campos);
      alerta('Usuário atualizado', `${u.nome} foi atualizado.`);
    } catch (e) {
      alerta('Não foi possível alterar', mensagemErro(e));
    }
  };

  // Abre o menu de ações do usuário: trocar papel, ativar ou desativar.
  const abrirAcoes = u => {
    if (u.id === usuario?.uid) {
      return alerta('Atenção', 'Você não pode alterar o próprio acesso.');
    }
    const outroPapel = u.papel === 'admin' ? 'almoxarife' : 'admin';
    alerta(u.nome, u.email, [
      { text: `Tornar ${ROTULO_PAPEL[outroPapel]}`, onPress: () => alterar(u, { papel: outroPapel }) },
      { text: u.ativo ? 'Desativar usuário' : 'Reativar usuário', onPress: () => alterar(u, { ativo: !u.ativo }) },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.topo}>
        <Button label="Novo usuário" onPress={() => navigation.navigate('UsuarioForm')} />
      </View>
      <FlatList
        data={usuarios || []}
        keyExtractor={u => u.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <Estado carregando={carregando} erro={erro} vazio={!carregando && !erro} mensagemVazio="Nenhum usuário." />
        }
        renderItem={({ item: u }) => (
          <TouchableOpacity style={[styles.card, !u.ativo && styles.inativo]} onPress={() => abrirAcoes(u)}>
            <Text style={styles.nome}>{u.nome}</Text>
            <Text style={styles.email}>{u.email}</Text>
            <Text style={styles.papel}>
              {ROTULO_PAPEL[u.papel] || u.papel}
              {u.ativo ? '' : ' • desativado'}
            </Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  topo: { padding: 10 },
  lista: { padding: 10, paddingTop: 0 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 2 },
  inativo: { opacity: 0.55 },
  nome: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  email: { fontSize: 12, color: '#666', marginTop: 2 },
  papel: { fontSize: 12, color: '#1E90FF', marginTop: 6, fontWeight: '600' },
});
