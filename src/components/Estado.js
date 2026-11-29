import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

// Feedback de carregamento / erro / lista vazia. Retorna null quando há conteúdo para mostrar.
export default function Estado({ carregando, erro, vazio, mensagemVazio = 'Nada por aqui.' }) {
  if (carregando) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#1E90FF" />
      </View>
    );
  }
  if (erro) {
    return (
      <View style={styles.container}>
        <Text style={styles.texto}>Não foi possível carregar os dados.</Text>
        <Text style={styles.detalhe}>Verifique sua conexão e permissões.</Text>
      </View>
    );
  }
  if (vazio) {
    return (
      <View style={styles.container}>
        <Text style={styles.texto}>{mensagemVazio}</Text>
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  container: { padding: 30, alignItems: 'center' },
  texto: { fontSize: 14, color: '#666', textAlign: 'center' },
  detalhe: { fontSize: 12, color: '#999', textAlign: 'center', marginTop: 4 },
});
