import { Alert, Platform } from 'react-native';

// Alert.alert do React Native não faz nada na web. Aqui, no celular usamos o Alert nativo e, na web,
// repassamos para o <DialogoHost /> (src/components/DialogoHost.js), que desenha um modal.
// Função do DialogoHost que recebe os diálogos; nula enquanto o host não é montado.
let ouvinte = null;

// Registra o ouvinte do host e retorna a função que o remove.
export function registrarHostDialogo(fn) {
  ouvinte = fn;
  return () => {
    if (ouvinte === fn) ouvinte = null;
  };
}

// Exibe um diálogo no formato do Alert.alert: (titulo, mensagem, botoes).
// Cada botão tem { text, style ('cancel' ou 'destructive'), onPress }.
export function alerta(titulo, mensagem, botoes) {
  if (Platform.OS !== 'web' || !ouvinte) {
    Alert.alert(titulo, mensagem, botoes);
    return;
  }
  ouvinte({ titulo, mensagem, botoes: botoes && botoes.length ? botoes : [{ text: 'OK' }] });
}
