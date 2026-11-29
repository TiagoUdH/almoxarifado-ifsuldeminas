import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import FilterTabs from '../components/FilterTabs';
import HistoricoCard from '../components/HistoricoCard';
import Estado from '../components/Estado';
import { observarMovimentacoes } from '../services/movimentacoes';
import { useObservado } from '../hooks/useObservado';
import { formatarDataHora } from '../utils/data';

// Opções do filtro por tipo de movimentação.
const FILTRO_OPTIONS = [
  { value: 'todos', label: 'Todos' },
  { value: 'entrada', label: 'Entradas' },
  { value: 'saida', label: 'Saídas' },
];

// Histórico de movimentações com filtro por tipo; tocar em um registro abre os detalhes.
export default function HistoricoScreen({ navigation }) {
  const [filtro, setFiltro] = useState('todos');
  const { dados: movimentacoes, carregando, erro } = useObservado(
    (cb, onErr) => observarMovimentacoes(cb, onErr, { tipo: filtro }),
    [filtro]
  );

  return (
    <View style={styles.container}>
      <FilterTabs options={FILTRO_OPTIONS} value={filtro} onChange={setFiltro} />

      <FlatList
        data={movimentacoes || []}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Estado
            carregando={carregando}
            erro={erro}
            vazio={!carregando && !erro}
            mensagemVazio="Nenhuma movimentação registrada."
          />
        }
        renderItem={({ item }) => (
          <HistoricoCard
            tipo={item.tipo}
            item={item.itemNome}
            quantidade={`${item.quantidade} ${item.unidade}`}
            responsavel={item.solicitante || item.responsavelNome}
            setor={item.setor || item.fornecedor || '—'}
            data={formatarDataHora(item.dataMovimento || item.criadoEm)}
            onPress={() => navigation.navigate('MovimentacaoDetalhe', { movimentacaoId: item.id })}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  listContent: { padding: 10 },
});
