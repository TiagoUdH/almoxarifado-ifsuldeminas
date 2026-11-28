import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { observarAutenticacao, observarUsuario, logout } from '../services/auth';

const AuthContext = createContext(null);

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

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>.');
  return ctx;
}
