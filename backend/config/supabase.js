/**
 * Configuración del cliente de Supabase en el servidor.
 * Se utiliza exclusivamente para validar la autenticidad de los tokens JWT
 * enviados por los clientes en la cabecera Authorization: Bearer <token>.
 */
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "ADVERTENCIA: Faltan SUPABASE_URL o SUPABASE_ANON_KEY en el archivo .env. La validación de tokens fallará."
  );
}

const supabase = createClient(supabaseUrl || "", supabaseAnonKey || "", {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

module.exports = { supabase };