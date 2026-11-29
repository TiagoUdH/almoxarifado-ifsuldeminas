import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';

// Campo de item que permite digitar ou selecionar um item existente.
// Se o nome digitado não existe e `onNovoItem` foi informado, oferece cadastrar um item novo.
// Seleção atual: `valor` (item existente) ou `novoNome` (item a criar).
export default function ItemCombobox({
  label = 'Item / Material',
  itens,
  valor,
  novoNome,
  onSelecionarItem,
  onNovoItem,
  onLimpar,
  style,
}) {
  const [texto, setTexto] = useState('');
  const [foco, setFoco] = useState(false);

  const selecionado = valor || novoNome;
  const termo = texto.trim().toLowerCase();
  // Até 6 itens cujo nome ou categoria contém o texto digitado.
  const sugestoes = (itens || [])
    .filter(i => !termo || i.nome.toLowerCase().includes(termo) || i.categoria.toLowerCase().includes(termo))
    .slice(0, 6);
  // Indica se o texto digitado coincide com o nome de um item existente.
  const exato = (itens || []).some(i => i.nome.toLowerCase() === termo);
  const mostrarLista = foco || !!termo;

  // Seleciona um item existente e limpa o texto digitado.
  const escolher = item => {
    setTexto('');
    onSelecionarItem(item);
  };

  // Define o texto digitado como nome de um item novo.
  const criar = () => {
    const nome = texto.trim();
    setTexto('');
    onNovoItem(nome);
  };

  // Com seleção feita, exibe o resumo e a opção de trocar.
  if (selecionado) {
    return (
      <View style={[styles.field, style]}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.selecionado}>
          <View style={{ flex: 1 }}>
            <Text style={styles.valor}>{valor ? `${valor.nome} (${valor.quantidade} ${valor.unidade})` : novoNome}</Text>
            {!valor && <Text style={styles.novoTag}>Novo item — será cadastrado nesta entrada</Text>}
          </View>
          <TouchableOpacity onPress={onLimpar}>
            <Text style={styles.trocar}>Trocar</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.field, style]}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        placeholder={onNovoItem ? 'Digite para buscar ou cadastrar um item' : 'Digite para buscar o item'}
        placeholderTextColor="#999"
        value={texto}
        onChangeText={setTexto}
        onFocus={() => setFoco(true)}
        autoCorrect={false}
      />
      {mostrarLista && (
        <View style={styles.lista}>
          {sugestoes.map(i => (
            <TouchableOpacity key={i.id} style={styles.linha} onPress={() => escolher(i)}>
              <Text style={styles.linhaNome}>{i.nome}</Text>
              <Text style={styles.linhaInfo}>
                {i.categoria} • {i.quantidade} {i.unidade}
              </Text>
            </TouchableOpacity>
          ))}
          {onNovoItem && !!termo && !exato && (
            <TouchableOpacity style={[styles.linha, styles.linhaNovo]} onPress={criar}>
              <Text style={styles.novoTexto}>➕ Cadastrar “{texto.trim()}” como novo item</Text>
            </TouchableOpacity>
          )}
          {sugestoes.length === 0 && !(onNovoItem && termo) && (
            <Text style={styles.vazio}>
              {onNovoItem ? 'Digite o nome para cadastrar um item novo.' : 'Nenhum item encontrado. Peça a um administrador para cadastrá-lo.'}
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 15 },
  label: { fontSize: 14, color: '#555', marginBottom: 5, fontWeight: '600' },
  input: { backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd', fontSize: 14, color: '#333' },
  lista: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: '#ddd', marginTop: 4, overflow: 'hidden' },
  linha: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  linhaNome: { fontSize: 14, fontWeight: '600', color: '#333' },
  linhaInfo: { fontSize: 12, color: '#777', marginTop: 2 },
  linhaNovo: { backgroundColor: '#eaf4ff' },
  novoTexto: { fontSize: 14, color: '#1E90FF', fontWeight: '600' },
  vazio: { padding: 12, fontSize: 13, color: '#999' },
  selecionado: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#ddd' },
  valor: { fontSize: 14, color: '#333', fontWeight: '600' },
  novoTag: { fontSize: 12, color: '#1E90FF', marginTop: 2 },
  trocar: { fontSize: 14, color: '#1E90FF', fontWeight: '600', marginLeft: 10 },
});
