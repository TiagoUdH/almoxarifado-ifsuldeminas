import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Button from '../components/Button';
import { useAuth } from '../context/AuthContext';

// Exibida quando a conta está autenticada, mas sem perfil em users/{uid} ou com perfil desativado.
// Permite apenas sair.
export default function SemAcessoScreen() {
  const { perfil, sair } = useAuth();
  const motivo = perfil
    ? 'Seu usuário está desativado. Procure o administrador do almoxarifado.'
    : 'Seu usuário ainda não foi cadastrado no sistema. Procure o administrador do almoxarifado.';

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Acesso não liberado</Text>
      <Text style={styles.texto}>{motivo}</Text>
      <Button label="Sair" variant="danger" onPress={sair} style={{ marginTop: 20, alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f5f5', justifyContent: 'center', padding: 30 },
  titulo: { fontSize: 20, fontWeight: 'bold', color: '#333', textAlign: 'center', marginBottom: 10 },
  texto: { fontSize: 14, color: '#666', textAlign: 'center' },
});
