import { Alert, Platform } from 'react-native';

// Alert.alert do React Native não faz nada na web. Aqui, no celular usamos o Alert nativo e, na web,
// repassamos para o <DialogoHost /> (src/components/DialogoHost.js), que desenha um modal.
let ouvinte = null;

export function registrarHostDialogo(fn) {
  ouvinte = fn;
  return () => {
    if (ouvinte === fn) ouvinte = null;
  };
}

/**
 * Mesmo contrato do Alert.alert: (titulo, mensagem?, botoes?).
 * botoes: [{ text, style?: 'cancel'|'destructive', onPress? }]
 */
export function alerta(titulo, mensagem, botoes) {
  if (Platform.OS !== 'web' || !ouvinte) {
    Alert.alert(titulo, mensagem, botoes);
    return;
  }
  ouvinte({ titulo, mensagem, botoes: botoes && botoes.length ? botoes : [{ text: 'OK' }] });
}
