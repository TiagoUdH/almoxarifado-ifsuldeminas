import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import StatCard from '../components/StatCard';
import QuickActionButton from '../components/QuickActionButton';
import MovimentacaoItem from '../components/MovimentacaoItem';
import { carregarResumo } from '../services/dashboard';
import { observarMovimentacoes } from '../services/movimentacoes';
import { useObservado } from '../hooks/useObservado';
import { formatarRelativa } from '../utils/data';
import { mensagemErro } from '../services/doc';
import { useAuth } from '../context/AuthContext';
import { observarAlertas } from '../services/notificacoes';

// Tela inicial: contadores, atalhos, alertas pendentes e últimas movimentações.
export default function DashboardScreen({ navigation }) {
  const { usuario } = useAuth();
  const [resumo, setResumo] = useState(null);
  const { dados: alertas } = useObservado((cb, onErr) => observarAlertas(cb, onErr), []);
  // Quantidade de alertas que o usuário atual ainda não leu.
  const naoLidos = (alertas || []).filter(a => !(a.lidoPor || []).includes(usuario?.uid)).length;
  const { dados: ultimas } = useObservado(
    (cb, onErr) => observarMovimentacoes(cb, onErr, { limite: 3 }),
    []
  );

  // Contadores não são em tempo real: recarrega sempre que a aba ganha foco.
  useFocusEffect(
    useCallback(() => {
      let ativo = true;
      carregarResumo()
        .then(r => ativo && setResumo(r))
        .catch(e => ativo && setResumo({ erro: e }));
      return () => {
        ativo = false;
      };
    }, [])
  );

  // Texto do contador, ou traço quando o valor está indisponível.
  const num = chave => (resumo && resumo[chave] != null ? String(resumo[chave]) : '—');
  const erroResumo = resumo?.erro ? mensagemErro(resumo.erro) : null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>IFSulDeMinas - Campus Muz</Text>
        <Text style={styles.headerSubtitle}>Almoxarifado</Text>
      </View>

      {naoLidos > 0 && (
        <TouchableOpacity style={styles.alerta} onPress={() => navigation.navigate('Alertas')}>
          <Text style={styles.alertaTexto}>
            ⚠️ {naoLidos} {naoLidos === 1 ? 'alerta de estoque baixo' : 'alertas de estoque baixo'}
          </Text>
        </TouchableOpacity>
      )}

      {erroResumo && (
        <View style={styles.erro}>
          <Text style={styles.erroTexto}>Não foi possível carregar alguns números: {erroResumo}</Text>
        </View>
      )}

      <View style={styles.statsContainer}>
        <StatCard number={num('totalItens')} label="Itens Cadastrados" />
        <StatCard number={num('estoqueBaixo')} label="Estoque Baixo" />
        <StatCard number={num('saidasHoje')} label="Saídas Hoje" />
        <StatCard number={num('entradasHoje')} label="Entradas Hoje" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ações Rápidas</Text>
        <View style={styles.actionsContainer}>
          <QuickActionButton icon="➕" label="Nova Entrada" onPress={() => navigation.navigate('Entrada')} />
          <QuickActionButton icon="➖" label="Nova Saída" onPress={() => navigation.navigate('Saida')} />
          <QuickActionButton icon="📦" label="Consultar Itens" onPress={() => navigation.navigate('Itens')} />
          <QuickActionButton icon="📋" label="Histórico" onPress={() => navigation.navigate('Historico')} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Últimas Movimentações</Text>
        {(ultimas || []).length === 0 && <Text style={styles.vazio}>Nenhuma movimentação registrada.</Text>}
        {(ultimas || []).map(m => (
          <MovimentacaoItem
            key={m.id}
            tipo={m.tipo === 'entrada' ? 'Entrada' : 'Saída'}
            desc={`${m.itemNome} - ${m.quantidade} ${m.unidade}`}
            data={formatarRelativa(m.criadoEm)}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#1E90FF', padding: 20, alignItems: 'center' },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  headerSubtitle: { color: '#fff', fontSize: 14, marginTop: 4 },
  alerta: { backgroundColor: '#fff3cd', margin: 10, marginBottom: 0, padding: 12, borderRadius: 8 },
  alertaTexto: { color: '#856404', fontWeight: 'bold', fontSize: 13 },
  erro: { backgroundColor: '#f8d7da', margin: 10, marginBottom: 0, padding: 12, borderRadius: 8 },
  erroTexto: { color: '#721c24', fontSize: 13 },
  statsContainer: { flexDirection: 'row', flexWrap: 'wrap', padding: 10 },
  section: { padding: 15 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 10 },
  vazio: { color: '#999', fontSize: 13 },
  actionsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
});
