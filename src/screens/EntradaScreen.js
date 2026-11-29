import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { alerta } from '../utils/dialogo';
import FormField from '../components/FormField';
import ItemPicker from '../components/ItemPicker';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';
import { useObservado } from '../hooks/useObservado';
import { observarItens } from '../services/itens';
import { registrarMovimentacao } from '../services/movimentacoes';
import { mensagemErro } from '../services/doc';
import { parseDataBR, parseNumero } from '../utils/data';

export default function EntradaScreen({ route, navigation }) {
  const { usuario, perfil } = useAuth();
  const { dados: itens } = useObservado((cb, onErr) => observarItens(cb, onErr), []);

  const [itemId, setItemId] = useState(null);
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

  const item = (itens || []).find(i => i.id === itemId) || null;

  const limpar = () => {
    setItemId(null);
    setQuantidade('');
    setFornecedor('');
    setNotaFiscal('');
    setDataEntrada('');
    setObservacoes('');
  };

  const handleRegistrar = async () => {
    const qtd = parseNumero(quantidade);
    if (!item) return alerta('Atenção', 'Selecione o item.');
    if (!Number.isFinite(qtd) || qtd <= 0) return alerta('Atenção', 'Informe uma quantidade maior que zero.');

    let dataMovimento = new Date();
    if (dataEntrada.trim()) {
      dataMovimento = parseDataBR(dataEntrada);
      if (!dataMovimento) return alerta('Atenção', 'Data inválida. Use o formato DD/MM/AAAA.');
    }

    setEnviando(true);
    try {
      await registrarMovimentacao({
        tipo: 'entrada',
        itemId: item.id,
        quantidade: qtd,
        usuario: { uid: usuario.uid, nome: perfil.nome },
        dataMovimento,
        fornecedor,
        notaFiscal,
        observacoes,
      });
      limpar();
      alerta('Entrada Registrada', 'A entrada de material foi registrada com sucesso!', [
        { text: 'OK' },
        { text: 'Ver histórico', onPress: () => navigation.navigate('Historico') },
      ]);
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

        <ItemPicker itens={itens} valor={item} onSelecionar={i => setItemId(i.id)} />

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
            placeholder="Selecione o item"
            value={item?.unidade || ''}
            editable={false}
          />
        </View>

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
  form: { padding: 20 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
  row: { flexDirection: 'row' },
});
