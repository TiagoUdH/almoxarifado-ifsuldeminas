import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import StatusBadge from '../components/StatusBadge';
import InfoRow from '../components/InfoRow';
import MovimentacaoItem from '../components/MovimentacaoItem';
import Button from '../components/Button';
import Estado from '../components/Estado';
import { useAuth } from '../context/AuthContext';
import { getStatusEstoque } from '../utils/estoque';
import { formatarDataBR } from '../utils/data';
import { observarItem } from '../services/itens';
import { observarMovimentacoes } from '../services/movimentacoes';
import { useObservado } from '../hooks/useObservado';

// Detalhes de um item: dados, últimas movimentações e atalhos de entrada, saída e edição.
export default function ItemDetalheScreen({ route, navigation }) {
  const { itemId } = route.params;
  const { isAdmin } = useAuth();
  const { dados: item, carregando, erro } = useObservado((cb, onErr) => observarItem(itemId, cb, onErr), [itemId]);
  const { dados: movs } = useObservado(
    (cb, onErr) => observarMovimentacoes(cb, onErr, { itemId, limite: 5 }),
    [itemId]
  );

  // Enquanto carrega, ou se o item não existe, exibe o estado correspondente.
  if (!item) {
    return (
      <View style={styles.container}>
        <Estado carregando={carregando} erro={erro} vazio mensagemVazio="Item não encontrado." />
      </View>
    );
  }

  // Status do estoque (normal, atenção ou baixo) conforme saldo e mínimo.
  const status = getStatusEstoque(item.quantidade, item.minimo);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.itemNome}>{item.nome}</Text>
        <StatusBadge color={status.cor} text={status.texto} size="large" />
        {item.ativo === false && <Text style={styles.inativo}>Item desativado</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações do Item</Text>
        <View style={styles.infoCard}>
          <InfoRow label="Categoria:" value={item.categoria} />
          <InfoRow label="Quantidade Atual:" value={`${item.quantidade} ${item.unidade}`} />
          <InfoRow label="Estoque Mínimo:" value={`${item.minimo} ${item.unidade}`} />
          <InfoRow label="Unidade de Medida:" value={item.unidade} />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Últimas Movimentações</Text>
        {(movs || []).length === 0 && <Text style={styles.vazio}>Nenhuma movimentação registrada.</Text>}
        {(movs || []).map(m => (
          <MovimentacaoItem
            key={m.id}
            tipo={m.tipo === 'entrada' ? 'Entrada' : 'Saída'}
            desc={`${m.quantidade} ${m.unidade} - ${m.solicitante || m.fornecedor || m.responsavelNome}`}
            data={formatarDataBR(m.criadoEm)}
            descStyle={{ fontSize: 13 }}
          />
        ))}
      </View>

      {isAdmin && (
        <View style={styles.actions}>
          <Button label="Editar Item" variant="secondary" onPress={() => navigation.navigate('ItemForm', { itemId })} />
        </View>
      )}

      {item.ativo !== false && (
        <View style={styles.actions}>
          <Button label="Registrar Entrada" onPress={() => navigation.navigate('Main', { screen: 'Entrada', params: { itemId } })} style={{ marginBottom: 10 }} />
          <Button label="Registrar Saída" variant="secondary" onPress={() => navigation.navigate('Main', { screen: 'Saida', params: { itemId } })} style={{ marginBottom: 10 }} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#1E90FF', padding: 20, alignItems: 'center' },
  itemNome: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  inativo: { color: '#fff', marginTop: 8, opacity: 0.9 },
  section: { padding: 15 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, textTransform: 'uppercase' },
  infoCard: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2 },
  vazio: { color: '#999', fontSize: 13 },
  actions: { padding: 15 },
});
