import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import Button from '../components/Button';
import Estado from '../components/Estado';
import { useObservado } from '../hooks/useObservado';
import {
  observarItem,
  observarCategorias,
  criarItem,
  atualizarItem,
  definirItemAtivo,
  criarCategoria,
} from '../services/itens';
import { mensagemErro } from '../services/doc';
import { parseNumero } from '../utils/data';

// Criar (sem params) ou editar (params.itemId). Somente admin (as Rules também exigem).
export default function ItemFormScreen({ route, navigation }) {
  const itemId = route.params?.itemId;
  const editando = Boolean(itemId);

  const { dados: item, carregando } = useObservado(
    (cb, onErr) => (editando ? observarItem(itemId, cb, onErr) : (cb(null), () => {})),
    [itemId]
  );
  const { dados: categorias } = useObservado((cb, onErr) => observarCategorias(cb, onErr), []);

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('');
  const [unidade, setUnidade] = useState('');
  const [minimo, setMinimo] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [preenchido, setPreenchido] = useState(!editando);
  const [salvando, setSalvando] = useState(false);

  // Preenche o formulário uma única vez com os dados do item em edição.
  useEffect(() => {
    if (editando && item && !preenchido) {
      setNome(item.nome);
      setCategoria(item.categoria);
      setUnidade(item.unidade);
      setMinimo(String(item.minimo));
      setPreenchido(true);
    }
  }, [editando, item, preenchido]);

  useEffect(() => {
    navigation.setOptions({ title: editando ? 'Editar Item' : 'Novo Item' });
  }, [editando, navigation]);

  // Valida o formulário, cria a categoria se for nova e salva o item (criação ou edição).
  const handleSalvar = async () => {
    const min = parseNumero(minimo);
    const qtd = quantidade.trim() ? parseNumero(quantidade) : 0;
    if (!nome.trim() || !categoria.trim() || !unidade.trim()) {
      return alerta('Atenção', 'Preencha nome, categoria e unidade.');
    }
    if (!Number.isFinite(min) || min < 0) return alerta('Atenção', 'Informe um estoque mínimo válido.');
    if (!editando && (!Number.isFinite(qtd) || qtd < 0)) {
      return alerta('Atenção', 'Informe uma quantidade inicial válida.');
    }

    setSalvando(true);
    try {
      const existe = (categorias || []).some(c => c.nome.toLowerCase() === categoria.trim().toLowerCase());
      if (!existe) await criarCategoria(categoria);

      if (editando) {
        await atualizarItem(itemId, { nome, categoria, unidade, minimo: min });
      } else {
        await criarItem({ nome, categoria, unidade, minimo: min, quantidade: qtd });
      }
      alerta(editando ? 'Item atualizado' : 'Item cadastrado', editando ? 'As alterações foram salvas.' : 'O item já está disponível nas listas.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (erro) {
      alerta('Não foi possível salvar', mensagemErro(erro));
    } finally {
      setSalvando(false);
    }
  };

  // Confirma e desativa ou reativa o item; itens não são excluídos.
  const handleAtivo = () => {
    const ativar = item.ativo === false;
    alerta(
      ativar ? 'Reativar item' : 'Desativar item',
      ativar
        ? 'O item voltará a aparecer nas listas e nos registros.'
        : 'O item deixará de aparecer nas listas e nos registros. O histórico é mantido.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: ativar ? 'Reativar' : 'Desativar',
          onPress: async () => {
            try {
              await definirItemAtivo(itemId, ativar);
              alerta(ativar ? 'Item reativado' : 'Item desativado', ativar ? 'O item voltou às listas.' : 'O histórico foi mantido.', [
                {
                  text: 'OK',
                  // Item desativado não tem mais detalhe útil: volta direto para a lista.
                  onPress: () => navigation.navigate('Main', { screen: 'Itens' }),
                },
              ]);
            } catch (erro) {
              alerta('Não foi possível concluir', mensagemErro(erro));
            }
          },
        },
      ]
    );
  };

  if (editando && !preenchido) {
    return (
      <View style={styles.container}>
        <Estado carregando={carregando} vazio={!carregando} mensagemVazio="Item não encontrado." />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        <FormField label="Nome" placeholder="Ex: Papel A4" value={nome} onChangeText={setNome} />

        <FormField label="Categoria" placeholder="Ex: Papelaria" value={categoria} onChangeText={setCategoria} />
        {(categorias || []).length > 0 && (
          <View style={styles.chips}>
            {categorias.map(c => (
              <TouchableOpacity
                key={c.id}
                style={[styles.chip, categoria === c.nome && styles.chipAtivo]}
                onPress={() => setCategoria(c.nome)}
              >
                <Text style={[styles.chipTexto, categoria === c.nome && styles.chipTextoAtivo]}>{c.nome}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.row}>
          <FormField
            label="Unidade"
            style={{ flex: 1 }}
            placeholder="un, kg, L..."
            autoCapitalize="none"
            value={unidade}
            onChangeText={setUnidade}
          />
          <FormField
            label="Estoque mínimo"
            style={{ flex: 1, marginLeft: 10 }}
            placeholder="0"
            keyboardType="numeric"
            value={minimo}
            onChangeText={setMinimo}
          />
        </View>

        {!editando ? (
          <FormField
            label="Quantidade inicial"
            placeholder="0"
            keyboardType="numeric"
            value={quantidade}
            onChangeText={setQuantidade}
          />
        ) : (
          <Text style={styles.aviso}>
            A quantidade em estoque só muda por entradas e saídas ({item.quantidade} {item.unidade} agora).
          </Text>
        )}

        <Button label="Salvar" onPress={handleSalvar} loading={salvando} style={{ marginTop: 10 }} />
        {editando && (
          <Button
            label={item.ativo === false ? 'Reativar item' : 'Desativar item'}
            variant={item.ativo === false ? 'secondary' : 'danger'}
            onPress={handleAtivo}
            style={{ marginTop: 10 }}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
  row: { flexDirection: 'row' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -8, marginBottom: 15 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8 },
  chipAtivo: { backgroundColor: '#1E90FF', borderColor: '#1E90FF' },
  chipTexto: { fontSize: 12, color: '#555' },
  chipTextoAtivo: { color: '#fff', fontWeight: 'bold' },
  aviso: { fontSize: 12, color: '#777', marginBottom: 10 },
});
