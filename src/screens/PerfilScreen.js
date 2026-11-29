import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { alerta } from '../utils/dialogo';
import { VERSAO_APP } from './SobreScreen';
import Avatar from '../components/Avatar';
import InfoRow from '../components/InfoRow';
import MenuItem from '../components/MenuItem';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { iniciais, ROTULO_PAPEL } from '../utils/texto';
import { notificacoesAtivadas, definirNotificacoes } from '../services/notificacoes';

// Dados do usuário logado, configurações, menus e botão de sair.
export default function PerfilScreen({ navigation }) {
  const { perfil, usuario, sair, isAdmin } = useAuth();

  const [notificacoes, setNotificacoes] = useState(true);

  useEffect(() => {
    notificacoesAtivadas().then(setNotificacoes);
  }, []);

  // Liga ou desliga as notificações e avisa quando a permissão é negada.
  const handleNotificacoes = async () => {
    const ativas = await definirNotificacoes(!notificacoes);
    setNotificacoes(ativas);
    if (!notificacoes && !ativas) {
      alerta('Permissão necessária', 'Ative as notificações do app nas configurações do aparelho.');
    }
  };

  // Pede confirmação antes de encerrar a sessão.
  const handleLogout = () => {
    alerta('Sair', 'Deseja realmente sair do sistema?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => sair() },
    ]);
  };

  // Espaçamento vertical aplicado às linhas de informação.
  const linha = { paddingVertical: 8 };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Avatar initials={iniciais(perfil?.nome)} />
        <Text style={styles.nome}>{perfil?.nome}</Text>
        <Text style={styles.email}>{perfil?.email || usuario?.email}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações do Usuário</Text>
        <View style={styles.infoCard}>
          <InfoRow label="Nome:" value={perfil?.nome || '—'} style={linha} />
          <InfoRow label="Matrícula:" value={perfil?.matricula || '—'} style={linha} />
          <InfoRow label="Cargo:" value={perfil?.cargo || '—'} style={linha} />
          <InfoRow label="Campus:" value={perfil?.campus || '—'} style={linha} />
          <InfoRow label="Acesso:" value={ROTULO_PAPEL[perfil?.papel] || '—'} style={linha} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configurações</Text>
        <MenuItem icon="🔔" label={`Notificações: ${notificacoes ? 'ativadas' : 'desativadas'}`} onPress={handleNotificacoes} />
        <MenuItem icon="⚠️" label="Alertas de Estoque" onPress={() => navigation.navigate('Alertas')} />
        {isAdmin && (
          <MenuItem icon="👥" label="Gerenciar Usuários" onPress={() => navigation.navigate('Usuarios')} />
        )}
        <MenuItem icon="🔒" label="Alterar Senha" onPress={() => navigation.navigate('AlterarSenha')} />
        <MenuItem icon="📱" label="Sobre o App" onPress={() => navigation.navigate('Sobre')} />
        <MenuItem icon="❓" label="Ajuda" onPress={() => navigation.navigate('Ajuda')} />
      </View>

      <Button label="Sair do Sistema" variant="danger" onPress={handleLogout} style={{ margin: 15, borderRadius: 10 }} />

      <Text style={styles.versao}>Versão {VERSAO_APP}</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#1E90FF', padding: 30, alignItems: 'center' },
  nome: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  email: { fontSize: 13, color: '#fff', marginTop: 5, opacity: 0.9 },
  section: { padding: 15 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, textTransform: 'uppercase' },
  infoCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2 },
  versao: { textAlign: 'center', color: '#999', fontSize: 12, marginBottom: 20 },
});
