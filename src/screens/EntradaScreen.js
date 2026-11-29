import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import ItemCombobox from '../components/ItemCombobox';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useObservado } from '../hooks/useObservado';
import { observarItens, observarCategorias, criarCategoria } from '../services/itens';
import { registrarMovimentacao, registrarEntradaNovoItem } from '../services/movimentacoes';
import { mensagemErro } from '../services/doc';
import { parseDataBR, parseNumero } from '../utils/data';

// Formulário de entrada de material, com cadastro de item novo para admin.
export default function EntradaScreen({ route, navigation }) {
  const { usuario, perfil, isAdmin } = useAuth();
  const { dados: itens } = useObservado((cb, onErr) => observarItens(cb, onErr), []);

  const { dados: categorias } = useObservado((cb, onErr) => observarCategorias(cb, onErr), []);

  const [itemId, setItemId] = useState(null);
  // Item que ainda não existe (somente admin cadastra): preenchido ao digitar um nome novo.
  const [novoNome, setNovoNome] = useState(null);
  const [categoria, setCategoria] = useState('');
  const [unidade, setUnidade] = useState('');
  const [minimo, setMinimo] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [fornecedor, setFornecedor] = useState('');
  const [notaFiscal, setNotaFiscal] = useState('');
  const [dataEntrada, setDataEntrada] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Item pré-selecionado vindo de ItemDetalhe.
  const itemIdParam = route.params?.itemId;
  useEffect(() => {
    if (itemIdParam) {
      setItemId(itemIdParam);
      navigation.setParams({ itemId: undefined });
    }
  }, [itemIdParam, navigation]);

  // Item existente selecionado, se houver.
  const item = (itens || []).find(i => i.id === itemId) || null;

  // Restaura o formulário ao estado inicial.
  const limpar = () => {
    setItemId(null);
    setNovoNome(null);
    setCategoria('');
    setUnidade('');
    setMinimo('');
    setQuantidade('');
    setFornecedor('');
    setNotaFiscal('');
    setDataEntrada('');
    setObservacoes('');
  };

  // Valida os dados e registra a entrada, criando o item antes quando for novo.
  const handleRegistrar = async () => {
    const qtd = parseNumero(quantidade);
    if (!item && !novoNome) return alerta('Atenção', 'Selecione um item ou digite o nome de um item novo.');
    if (!Number.isFinite(qtd) || qtd <= 0) return alerta('Atenção', 'Informe uma quantidade maior que zero.');

    let dataMovimento = new Date();
    if (dataEntrada.trim()) {
      dataMovimento = parseDataBR(dataEntrada);
      if (!dataMovimento) return alerta('Atenção', 'Data inválida. Use o formato DD/MM/AAAA.');
    }

    const min = minimo.trim() ? parseNumero(minimo) : 0;
    if (novoNome) {
      if (!categoria.trim() || !unidade.trim()) {
        return alerta('Atenção', 'Informe a categoria e a unidade do novo item.');
      }
      if (!Number.isFinite(min) || min < 0) return alerta('Atenção', 'Informe um estoque mínimo válido.');
    }

    setEnviando(true);
    try {
      const responsavel = { uid: usuario.uid, nome: perfil.nome };
      if (novoNome) {
        const existe = (categorias || []).some(c => c.nome.toLowerCase() === categoria.trim().toLowerCase());
        if (!existe) await criarCategoria(categoria);
        await registrarEntradaNovoItem({
          nome: novoNome,
          categoria,
          unidade,
          minimo: min,
          quantidade: qtd,
          usuario: responsavel,
          dataMovimento,
          fornecedor,
          notaFiscal,
          observacoes,
        });
      } else {
        await registrarMovimentacao({
          tipo: 'entrada',
          itemId: item.id,
          quantidade: qtd,
          usuario: responsavel,
          dataMovimento,
          fornecedor,
          notaFiscal,
          observacoes,
        });
      }
      const criouItem = !!novoNome;
      limpar();
      alerta(
        'Entrada Registrada',
        criouItem
          ? 'O item foi cadastrado e a entrada registrada com sucesso!'
          : 'A entrada de material foi registrada com sucesso!',
        [
        { text: 'OK' },
          { text: 'Ver histórico', onPress: () => navigation.navigate('Historico') },
        ]
      );
    } catch (erro) {
      alerta('Não foi possível registrar', mensagemErro(erro));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.form}>
        <Text style={styles.title}>Registrar Entrada de Material</Text>

        <ItemCombobox
          itens={itens}
          valor={item}
          novoNome={novoNome}
          onSelecionarItem={i => setItemId(i.id)}
          onNovoItem={isAdmin ? setNovoNome : undefined}
          onLimpar={() => {
            setItemId(null);
            setNovoNome(null);
          }}
        />

        <View style={styles.row}>
          <FormField
            label="Quantidade"
            style={{ flex: 1 }}
            placeholder="0"
            keyboardType="numeric"
            value={quantidade}
            onChangeText={setQuantidade}
          />
          <FormField
            label="Unidade"
            style={{ flex: 1, marginLeft: 10 }}
            placeholder={novoNome ? 'un, kg, L...' : 'Selecione o item'}
            value={novoNome ? unidade : item?.unidade || ''}
            onChangeText={setUnidade}
            editable={!!novoNome}
          />
        </View>

        {novoNome && (
          <View style={styles.novoItem}>
            <Text style={styles.novoTitulo}>Dados do novo item</Text>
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
            <FormField
              label="Estoque mínimo"
              placeholder="0"
              keyboardType="numeric"
              value={minimo}
              onChangeText={setMinimo}
            />
          </View>
        )}

        <FormField
          label="Fornecedor"
          placeholder="Nome do fornecedor"
          value={fornecedor}
          onChangeText={setFornecedor}
        />

        <FormField
          label="Nota Fiscal"
          placeholder="Número da NF"
          value={notaFiscal}
          onChangeText={setNotaFiscal}
        />

        <FormField
          label="Data de Entrada"
          placeholder="DD/MM/AAAA (vazio = hoje)"
          keyboardType="numbers-and-punctuation"
          value={dataEntrada}
          onChangeText={setDataEntrada}
        />

        <FormField
          label="Observações"
          inputStyle={{ height: 80 }}
          placeholder="Observações adicionais..."
          multiline
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <Button label="Registrar Entrada" onPress={handleRegistrar} loading={enviando} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  novoItem: { backgroundColor: '#eaf4ff', padding: 12, borderRadius: 8, marginBottom: 15 },
  novoTitulo: { fontSize: 14, fontWeight: 'bold', color: '#1E90FF', marginBottom: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: -8, marginBottom: 15 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', marginRight: 8, marginBottom: 8 },
  chipAtivo: { backgroundColor: '#1E90FF', borderColor: '#1E90FF' },
  chipTexto: { fontSize: 12, color: '#555' },
  chipTextoAtivo: { color: '#fff', fontWeight: 'bold' },
  form: { padding: 20 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
  row: { flexDirection: 'row' },
});
