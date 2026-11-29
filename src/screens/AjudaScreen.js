import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';

// Perguntas e respostas exibidas na tela de ajuda.
const TOPICOS = [
  {
    titulo: 'Como registrar uma entrada?',
    texto:
      'Na aba Entrada, digite o nome do item e escolha-o na lista, informe a quantidade e, se quiser, fornecedor, nota fiscal e data. Toque em "Registrar Entrada". Se o item ainda não existir, um administrador pode digitar o nome novo e cadastrá-lo na própria entrada.',
  },
  {
    titulo: 'Como registrar uma saída?',
    texto:
      'Na aba Saída, escolha o item, informe a quantidade, o solicitante e o setor. A saída só é aceita se houver saldo suficiente. Você também pode abrir o item em Itens e tocar em "Registrar Saída".',
  },
  {
    titulo: 'Como ver os detalhes de uma movimentação?',
    texto: 'Na aba Histórico, toque em qualquer registro para ver quem registrou, datas, fornecedor/solicitante, setor e observações.',
  },
  {
    titulo: 'O que significam os status do estoque?',
    texto:
      'Normal: estoque confortável. Atenção: está se aproximando do mínimo. Baixo: a quantidade chegou ao estoque mínimo ou abaixo, e um alerta é gerado.',
  },
  {
    titulo: 'Como funcionam os alertas?',
    texto:
      'Quando um item atinge o estoque mínimo, um alerta é criado e aparece no Início e em Perfil > Alertas de Estoque. Com as notificações ativadas, os outros aparelhos também são avisados.',
  },
  {
    titulo: 'Como cadastrar ou editar um item?',
    texto:
      'Somente administradores. Em Itens, toque em "Novo item" ou abra um item e use "Editar Item". Itens não são apagados: podem ser desativados e reativados, e o histórico é mantido.',
  },
  {
    titulo: 'Como alterar minha senha?',
    texto: 'Em Perfil > Alterar Senha, informe a senha atual e a nova senha (mínimo de 6 caracteres).',
  },
  {
    titulo: 'Não consigo entrar ou vejo "Sem acesso"',
    texto:
      'Confira e-mail e senha. Se a mensagem for de acesso, sua conta pode estar desativada ou sem permissão: procure um administrador do almoxarifado.',
  },
];

// Perguntas frequentes em lista expansível.
export default function AjudaScreen() {
  // Índice da pergunta aberta; nulo quando todas estão fechadas.
  const [aberto, setAberto] = useState(0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.intro}>Dúvidas frequentes sobre o uso do app.</Text>
      {TOPICOS.map((t, i) => {
        const ativo = aberto === i;
        return (
          <TouchableOpacity key={t.titulo} style={styles.card} onPress={() => setAberto(ativo ? null : i)} activeOpacity={0.8}>
            <View style={styles.linha}>
              <Text style={styles.titulo}>{t.titulo}</Text>
              <Text style={styles.seta}>{ativo ? '−' : '+'}</Text>
            </View>
            {ativo && <Text style={styles.texto}>{t.texto}</Text>}
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  conteudo: { padding: 15 },
  intro: { fontSize: 14, color: '#666', marginBottom: 12 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 8, elevation: 1 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titulo: { flex: 1, fontSize: 15, fontWeight: '600', color: '#333' },
  seta: { fontSize: 20, color: '#1E90FF', marginLeft: 10, fontWeight: 'bold' },
  texto: { fontSize: 14, color: '#555', lineHeight: 21, marginTop: 10 },
});
