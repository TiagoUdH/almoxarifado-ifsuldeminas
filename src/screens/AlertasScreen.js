import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import Estado from '../components/Estado';
import { useAuth } from '../context/AuthContext';
import { useObservado } from '../hooks/useObservado';
import { observarAlertas, marcarAlertaComoLido } from '../services/notificacoes';
import { formatarDataHora } from '../utils/data';

// Lista os alertas de estoque baixo; tocar em um alerta o marca como lido e abre o item.
export default function AlertasScreen({ navigation }) {
  const { usuario } = useAuth();
  const { dados: alertas, carregando, erro } = useObservado((cb, onErr) => observarAlertas(cb, onErr), []);

  // Marca o alerta como lido para o usuário atual e abre o detalhe do item.
  const abrir = alerta => {
    if (usuario && !(alerta.lidoPor || []).includes(usuario.uid)) {
      marcarAlertaComoLido(alerta.id, usuario.uid).catch(() => {});
    }
    navigation.navigate('ItemDetalhe', { itemId: alerta.itemId });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={alertas || []}
        keyExtractor={a => a.id}
        contentContainerStyle={styles.lista}
        ListEmptyComponent={
          <Estado carregando={carregando} erro={erro} vazio={!carregando && !erro} mensagemVazio="Nenhum alerta de estoque." />
        }
        renderItem={({ item: a }) => {
          const lido = (a.lidoPor || []).includes(usuario?.uid);
          return (
            <TouchableOpacity style={[styles.card, !lido && styles.naoLido]} onPress={() => abrir(a)}>
              <Text style={styles.titulo}>{a.itemNome}</Text>
              <Text style={styles.texto}>
                Estoque em {a.quantidade} (mínimo {a.minimo})
              </Text>
              <Text style={styles.data}>{formatarDataHora(a.criadoEm)}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  lista: { padding: 10 },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 10, elevation: 1 },
  naoLido: { borderLeftWidth: 4, borderLeftColor: '#ff4444' },
  titulo: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  texto: { fontSize: 13, color: '#666', marginTop: 3 },
  data: { fontSize: 11, color: '#999', marginTop: 6 },
});
