import { useEffect, useState } from 'react';

/**
 * Assina uma fonte em tempo real (onSnapshot) e devolve { dados, carregando, erro }.
 * `assinar(callback, onError)` deve retornar a função de cancelamento.
 * Reassina quando `deps` mudam.
 */
export function useObservado(assinar, deps = []) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null });

  useEffect(() => {
    setEstado(atual => ({ ...atual, carregando: true, erro: null }));
    return assinar(
      dados => setEstado({ dados, carregando: false, erro: null }),
      erro => setEstado({ dados: null, carregando: false, erro })
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return estado;
}
