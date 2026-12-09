/**
 * Contexto global de autenticación (AuthContext).
 * Provee usuario activo, estado de carga y datos formateados para el Navbar.
 */
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabaseClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let montado = true;

    // 1. Obtener sesión persistida al cargar la app
    supabase.auth.getSession().then(({ data: { session: sesionInicial } }) => {
      if (!montado) return;
      setSession(sesionInicial);
      setUser(sesionInicial?.user ?? null);
      setLoading(false);
    });

    // 2. Escuchar cambios de sesión en tiempo real (Login, Logout, Password Recovery)
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nuevaSesion) => {
      if (!montado) return;
      setSession(nuevaSesion);
      setUser(nuevaSesion?.user ?? null);
      setLoading(false);
    });

    return () => {
      montado = false;
      subscription.unsubscribe();
    };
  }, []);

  // Extrae el nombre del usuario para mostrarlo en el Sidebar/Navbar
  const nombreUsuario =
    user?.user_metadata?.nombre_completo ||
    (user?.email ? user.email.split("@")[0] : "Usuario");

  const value = {
    session,
    user,
    loading,
    nombreUsuario,
    isAuthenticated: Boolean(session?.user),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe utilizarse dentro de un AuthProvider");
  }
  return context;
}