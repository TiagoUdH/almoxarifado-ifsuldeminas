import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { observarAutenticacao, observarUsuario, logout } from '../services/auth';

// Contexto com os dados de autenticação e o perfil do usuário logado.
const AuthContext = createContext(null);

// Observa o login e o perfil em users/{uid} e disponibiliza os dados ao app.
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null); // usuário do Firebase Auth
  const [perfil, setPerfil] = useState(null); // documento users/{uid}
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let cancelarPerfil = null;

    const cancelarAuth = observarAutenticacao(user => {
      cancelarPerfil?.();
      cancelarPerfil = null;
      setUsuario(user);

      if (!user) {
        setPerfil(null);
        setCarregando(false);
        return;
      }

      setCarregando(true);
      cancelarPerfil = observarUsuario(
        user.uid,
        dados => {
          setPerfil(dados);
          setCarregando(false);
        },
        () => {
          setPerfil(null);
          setCarregando(false);
        }
      );
    });

    return () => {
      cancelarAuth();
      cancelarPerfil?.();
    };
  }, []);

  // Valor do contexto, com papel e permissões derivados do perfil.
  const valor = useMemo(() => {
    const papel = perfil?.papel ?? null;
    return {
      usuario,
      perfil,
      papel,
      isAdmin: papel === 'admin',
      // Autenticado e com perfil ativo (exigido pelas Security Rules).
      temAcesso: Boolean(usuario && perfil && perfil.ativo === true),
      carregando,
      sair: logout,
    };
  }, [usuario, perfil, carregando]);

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// Hook de acesso ao contexto; só funciona dentro do AuthProvider.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  return ctx;
}
