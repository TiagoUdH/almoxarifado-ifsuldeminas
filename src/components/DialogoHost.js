import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { registrarHostDialogo } from '../utils/dialogo';

// Montado uma vez em App.js; só é usado na web (ver src/utils/dialogo.js).
// Modal que exibe os diálogos da web, em fila, um por vez.
export default function DialogoHost() {
  const [fila, setFila] = useState([]);

  useEffect(() => registrarHostDialogo(d => setFila(f => [...f, d])), []);

  const atual = fila[0];
  // Remove o diálogo atual da fila e executa a ação do botão.
  const fechar = botao => {
    setFila(f => f.slice(1));
    botao.onPress?.();
  };

  return (
    <Modal visible={!!atual} transparent animationType="none" onRequestClose={() => atual && fechar(atual.botoes.find(b => b.style === 'cancel') || atual.botoes[0])}>
      <View style={styles.fundo}>
        {atual && (
          <View style={styles.caixa}>
            <Text style={styles.titulo}>{atual.titulo}</Text>
            {!!atual.mensagem && <Text style={styles.mensagem}>{atual.mensagem}</Text>}
            <View style={styles.botoes}>
              {atual.botoes.map((b, i) => (
                <TouchableOpacity key={i} style={styles.botao} onPress={() => fechar(b)}>
                  <Text style={[styles.textoBotao, b.style === 'destructive' && styles.destrutivo, b.style === 'cancel' && styles.cancelar]}>
                    {b.text}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center', padding: 20 },
  caixa: { backgroundColor: '#fff', borderRadius: 12, padding: 20, width: '100%', maxWidth: 420 },
  titulo: { fontSize: 17, fontWeight: 'bold', color: '#333' },
  mensagem: { fontSize: 14, color: '#555', marginTop: 8, lineHeight: 20 },
  botoes: { marginTop: 16 },
  botao: { paddingVertical: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: '#eee' },
  textoBotao: { fontSize: 15, fontWeight: '600', color: '#1E90FF' },
  destrutivo: { color: '#ff4444' },
  cancelar: { color: '#666', fontWeight: 'normal' },
});
