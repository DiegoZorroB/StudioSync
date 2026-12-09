/**
 * Servicio de autenticación con Supabase Auth.
 * Gestiona login, registro, cierre de sesión y flujo completo de recuperación de contraseña.
 */
import { supabase } from "./supabaseClient";

export const authService = {
  // Iniciar sesión con correo y contraseña
  async iniciarSesion({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  // Registrar nuevo usuario guardando su nombre en los metadatos
  async registrarUsuario({ nombre, email, password }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre_completo: nombre,
        },
      },
    });
    if (error) throw error;
    return data;
  },

  // Enviar correo electrónico para recuperación de contraseña
  async solicitarRecuperacion(email) {
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    });
    if (error) throw error;
  },

  // Establecer nueva contraseña una vez validado el enlace de recuperación
  async actualizarContrasena(nuevaContrasena) {
    const { data, error } = await supabase.auth.updateUser({
      password: nuevaContrasena,
    });
    if (error) throw error;
    return data;
  },

  // Cerrar sesión actual
  async cerrarSesion() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },
};