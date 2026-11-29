import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, FlatList, StyleSheet } from 'react-native';
import SearchInput from './SearchInput';

// Campo que abre um modal de busca para escolher um item da lista.
export default function ItemPicker({ label = 'Item / Material', itens, valor, onSelecionar, placeholder = 'Toque para escolher o item', style }) {
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState('');

  const termo = busca.toLowerCase();
  // Itens cujo nome ou categoria contém o texto da busca.
  const filtrados = (itens || []).filter(
    i => i.nome.toLowerCase().includes(termo) || i.categoria.toLowerCase().includes(termo)
  );

  // Fecha o modal e limpa a busca.
  const fechar = () => {
    setAberto(false);
    setBusca('');
  };

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.input} onPress={() => setAberto(true)}>
        <Text style={valor ? styles.valor : styles.placeholder}>
          {valor ? `${valor.nome} (${valor.quantidade} ${valor.unidade})` : placeholder}
        </Text>
      </TouchableOpacity>

      <Modal visible={aberto} animationType="slide" onRequestClose={fechar}>
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitulo}>Escolher item</Text>
            <TouchableOpacity onPress={fechar}>
              <Text style={styles.fechar}>Fechar</Text>
            </TouchableOpacity>
          </View>
          <SearchInput placeholder="Buscar item ou categoria..." value={busca} onChangeText={setBusca} />
          <FlatList
            data={filtrados}
            keyExtractor={i => i.id}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Text style={styles.vazio}>Nenhum item encontrado.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.linha}
                onPress={() => {
                  onSelecionar(item);
                  fechar();
                }}
              >
                <Text style={styles.linhaNome}>{item.nome}</Text>
                <Text style={styles.linhaInfo}>
                  {item.categoria} • {item.quantidade} {item.unidade}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 15 },
  label: { fontSize: 14, color: '#555', marginBottom: 5, fontWeight: '600' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  valor: { fontSize: 14, color: '#333' },
  placeholder: { fontSize: 14, color: '#999' },
  modal: { flex: 1, backgroundColor: '#f5f5f5', paddingTop: 40 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#fff' },
  modalTitulo: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  fechar: { fontSize: 15, color: '#1E90FF', fontWeight: '600' },
  linha: { backgroundColor: '#fff', padding: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  linhaNome: { fontSize: 15, fontWeight: '600', color: '#333' },
  linhaInfo: { fontSize: 12, color: '#777', marginTop: 3 },
  vazio: { textAlign: 'center', color: '#999', padding: 30 },
});
