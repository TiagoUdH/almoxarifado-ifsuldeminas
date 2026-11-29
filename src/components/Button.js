import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

// Cores de cada variante do botão: principal, secundário e perigo.
const VARIANTS = {
  primary: { container: { backgroundColor: '#1E90FF' }, text: { color: '#fff' } },
  secondary: { container: { backgroundColor: '#fff', borderWidth: 2, borderColor: '#1E90FF' }, text: { color: '#1E90FF' } },
  danger: { container: { backgroundColor: '#ff4444' }, text: { color: '#fff' } },
};

// Botão padrão do app, com estados de carregamento e desativado.
export default function Button({ label, onPress, variant = 'primary', style, textStyle, loading = false, disabled = false }) {
  const variantStyle = VARIANTS[variant] || VARIANTS.primary;
  const inativo = loading || disabled;
  return (
    <TouchableOpacity
      style={[styles.base, variantStyle.container, inativo && styles.inativo, style]}
      onPress={onPress}
      disabled={inativo}
    >
      {loading ? (
        <ActivityIndicator color={variantStyle.text.color} />
      ) : (
        <Text style={[styles.text, variantStyle.text, textStyle]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: { padding: 15, borderRadius: 8, alignItems: 'center' },
  text: { fontSize: 16, fontWeight: 'bold' },
  inativo: { opacity: 0.6 },
});
