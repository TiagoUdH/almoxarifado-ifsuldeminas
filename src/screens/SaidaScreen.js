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

// Formulário de saída de material, validando o saldo disponível.
export default function SaidaScreen({ route, navigation }) {
  const { usuario, perfil } = useAuth();
  const { dados: itens } = useObservado((cb, onErr) => observarItens(cb, onErr), []);

  const [itemId, setItemId] = useState(null);
  const [quantidade, setQuantidade] = useState('');
  const [solicitante, setSolicitante] = useState('');
  const [setor, setSetor] = useState('');
  const [finalidade, setFinalidade] = useState('');
  const [dataSaida, setDataSaida] = useState('');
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

  // Item selecionado, se houver.
  const item = (itens || []).find(i => i.id === itemId) || null;

  // Restaura o formulário ao estado inicial.
  const limpar = () => {
    setItemId(null);
    setQuantidade('');
    setSolicitante('');
    setSetor('');
    setFinalidade('');
    setDataSaida('');
    setObservacoes('');
  };

  // Valida os dados e registra a saída do item selecionado.
  const handleRegistrar = async () => {
    const qtd = parseNumero(quantidade);
    if (!item) return alerta('Atenção', 'Selecione o item.');
    if (!Number.isFinite(qtd) || qtd <= 0) return alerta('Atenção', 'Informe uma quantidade maior que zero.');
    if (qtd > item.quantidade) {
      return alerta('Saldo insuficiente', `Disponível: ${item.quantidade} ${item.unidade}.`);
    }

    let dataMovimento = new Date();
    if (dataSaida.trim()) {
      dataMovimento = parseDataBR(dataSaida);
      if (!dataMovimento) return alerta('Atenção', 'Data inválida. Use o formato DD/MM/AAAA.');
    }

    setEnviando(true);
    try {
      await registrarMovimentacao({
        tipo: 'saida',
        itemId: item.id,
        quantidade: qtd,
        usuario: { uid: usuario.uid, nome: perfil.nome },
        dataMovimento,
        solicitante,
        setor,
        finalidade,
        observacoes,
      });
      limpar();
      alerta('Saída Registrada', 'A saída de material foi registrada com sucesso!', [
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
        <Text style={styles.title}>Registrar Saída de Material</Text>

        <ItemPicker itens={itens} valor={item} onSelecionar={i => setItemId(i.id)} />

        <FormField
          label={item ? `Quantidade (disponível: ${item.quantidade} ${item.unidade})` : 'Quantidade'}
          placeholder="0"
          keyboardType="numeric"
          value={quantidade}
          onChangeText={setQuantidade}
        />

        <FormField
          label="Solicitante"
          placeholder="Nome do solicitante"
          value={solicitante}
          onChangeText={setSolicitante}
        />

        <FormField
          label="Setor / Departamento"
          placeholder="Ex: TI, Administrativo..."
          value={setor}
          onChangeText={setSetor}
        />

        <FormField
          label="Finalidade"
          inputStyle={{ height: 80 }}
          placeholder="Motivo da solicitação..."
          multiline
          value={finalidade}
          onChangeText={setFinalidade}
        />

        <FormField
          label="Data de Saída"
          placeholder="DD/MM/AAAA (vazio = hoje)"
          keyboardType="numbers-and-punctuation"
          value={dataSaida}
          onChangeText={setDataSaida}
        />

        <FormField
          label="Observações"
          inputStyle={{ height: 80 }}
          placeholder="Observações adicionais..."
          multiline
          value={observacoes}
          onChangeText={setObservacoes}
        />

        <Button label="Registrar Saída" onPress={handleRegistrar} loading={enviando} style={{ marginTop: 10 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  form: { padding: 20 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
});
