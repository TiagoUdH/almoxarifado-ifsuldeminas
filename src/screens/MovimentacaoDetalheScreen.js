import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import InfoRow from '../components/InfoRow';
import Button from '../components/Button';
import Estado from '../components/Estado';
import { observarMovimentacao } from '../services/movimentacoes';
import { useObservado } from '../hooks/useObservado';
import { formatarDataBR, formatarDataHora } from '../utils/data';

// Detalhes completos de uma movimentação do histórico.
export default function MovimentacaoDetalheScreen({ route, navigation }) {
  const { movimentacaoId } = route.params;
  const { dados: mov, carregando, erro } = useObservado(
    (cb, onErr) => observarMovimentacao(movimentacaoId, cb, onErr),
    [movimentacaoId]
  );

  if (!mov) {
    return (
      <View style={styles.container}>
        <Estado carregando={carregando} erro={erro} vazio mensagemVazio="Movimentação não encontrada." />
      </View>
    );
  }

  // Define a cor e os campos exibidos conforme o tipo da movimentação.
  const entrada = mov.tipo === 'entrada';
  // Só mostra os campos que foram preenchidos no registro.
  const campos = entrada
    ? [
        ['Fornecedor:', mov.fornecedor],
        ['Nota Fiscal:', mov.notaFiscal],
      ]
    : [
        ['Solicitante:', mov.solicitante],
        ['Setor:', mov.setor],
        ['Finalidade:', mov.finalidade],
      ];

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, { backgroundColor: entrada ? '#00C851' : '#ff4444' }]}>
        <Text style={styles.tipo}>{entrada ? 'Entrada' : 'Saída'}</Text>
        <Text style={styles.itemNome}>{mov.itemNome}</Text>
        <Text style={styles.quantidade}>
          {entrada ? '+' : '−'}
          {mov.quantidade} {mov.unidade}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detalhes</Text>
        <View style={styles.card}>
          <InfoRow label="Data do movimento:" value={formatarDataBR(mov.dataMovimento)} />
          <InfoRow label="Registrado em:" value={formatarDataHora(mov.criadoEm)} />
          <InfoRow label="Registrado por:" value={mov.responsavelNome || '—'} />
          {campos.map(([rotulo, valor]) => (
            <InfoRow key={rotulo} label={rotulo} value={valor || '—'} />
          ))}
        </View>
      </View>

      {!!mov.observacoes && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Observações</Text>
          <View style={styles.card}>
            <Text style={styles.observacoes}>{mov.observacoes}</Text>
          </View>
        </View>
      )}

      <View style={styles.actions}>
        <Button label="Ver item" variant="secondary" onPress={() => navigation.navigate('ItemDetalhe', { itemId: mov.itemId })} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { padding: 20, alignItems: 'center' },
  tipo: { color: '#fff', fontSize: 13, fontWeight: 'bold', textTransform: 'uppercase', opacity: 0.9 },
  itemNome: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 6, textAlign: 'center' },
  quantidade: { color: '#fff', fontSize: 28, fontWeight: 'bold', marginTop: 6 },
  section: { padding: 15, paddingBottom: 0 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, textTransform: 'uppercase' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2 },
  observacoes: { fontSize: 14, color: '#333', lineHeight: 20 },
  actions: { padding: 15 },
});
