import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Constants from 'expo-constants';
import InfoRow from '../components/InfoRow';

// Versão do app, lida do app.json.
export const VERSAO_APP = Constants.expoConfig?.version ?? '1.0.0';

// Informações gerais sobre o app e a instituição.
export default function SobreScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.emoji}>📦</Text>
        <Text style={styles.nome}>Almoxarifado</Text>
        <Text style={styles.sub}>IF Sul de Minas — Campus Muzambinho</Text>
        <Text style={styles.versao}>Versão {VERSAO_APP}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre</Text>
        <View style={styles.card}>
          <Text style={styles.texto}>
            Aplicativo para controle do almoxarifado: cadastro de itens, registro de entradas e saídas, histórico de
            movimentações e alertas de estoque baixo.
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informações</Text>
        <View style={styles.card}>
          <InfoRow label="Versão:" value={VERSAO_APP} />
          <InfoRow label="Instituição:" value="IF Sul de Minas" />
          <InfoRow label="Campus:" value="Muzambinho" />
          <InfoRow label="Plataforma:" value="Expo / React Native" />
          <InfoRow label="Dados:" value="Firebase (Auth e Firestore)" />
        </View>
      </View>

      <Text style={styles.rodape}>© {new Date().getFullYear()} IF Sul de Minas</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5' },
  header: { backgroundColor: '#1E90FF', padding: 30, alignItems: 'center' },
  emoji: { fontSize: 48 },
  nome: { fontSize: 22, fontWeight: 'bold', color: '#fff', marginTop: 8 },
  sub: { fontSize: 13, color: '#fff', marginTop: 4, opacity: 0.9 },
  versao: { fontSize: 12, color: '#fff', marginTop: 8, opacity: 0.8 },
  section: { padding: 15, paddingBottom: 0 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: '#666', marginBottom: 10, textTransform: 'uppercase' },
  card: { backgroundColor: '#fff', padding: 15, borderRadius: 10, elevation: 2 },
  texto: { fontSize: 14, color: '#333', lineHeight: 21 },
  rodape: { textAlign: 'center', color: '#999', fontSize: 12, padding: 20 },
});
