import React, { useState } from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import SearchInput from '../components/SearchInput';
import ItemCard from '../components/ItemCard';
import Estado from '../components/Estado';
import { getStatusEstoque } from '../utils/estoque';
import { observarItens } from '../services/itens';
import { useObservado } from '../hooks/useObservado';

export default function ItensScreen({ navigation }) {
  const [busca, setBusca] = useState('');
  const { dados: itens, carregando, erro } = useObservado((cb, onErr) => observarItens(cb, onErr), []);

  const termo = busca.toLowerCase();
  const itensFiltrados = (itens || []).filter(item =>
    item.nome.toLowerCase().includes(termo) ||
    item.categoria.toLowerCase().includes(termo)
  );

  return (
    <View style={styles.container}>
      <SearchInput placeholder="Buscar item ou categoria..." value={busca} onChangeText={setBusca} />

      <FlatList
        data={itensFiltrados}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Estado
            carregando={carregando}
            erro={erro}
            vazio={!carregando && !erro}
            mensagemVazio={busca ? 'Nenhum item encontrado.' : 'Nenhum item cadastrado.'}
          />
        }
        renderItem={({ item }) => (
          <ItemCard
            nome={item.nome}
            categoria={item.categoria}
            quantidade={item.quantidade}
            unidade={item.unidade}
            status={getStatusEstoque(item.quantidade, item.minimo, true)}
            onPress={() => navigation.navigate('ItemDetalhe', { itemId: item.id })}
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
