/**
 * Middleware de autenticación y protección de endpoints.
 * Cumple el requerimiento de verificar el token de acceso y devolver 401
 * si la solicitud carece de credenciales válidas.
 */
const { supabase } = require("../config/supabase");

async function verificarAutenticacion(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    // 1. Verificar que exista la cabecera Authorization con esquema Bearer
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        error: "No autorizado. Se requiere un token de acceso Bearer válido.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        error: "No autorizado. El token de acceso está vacío.",
      });
    }

    // 2. Validar el JWT directamente contra Supabase Auth
    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user) {
      return res.status(401).json({
        error: "Token inválido o expirado. Por favor, inicia sesión nuevamente.",
      });
    }

    // 3. Guardar el usuario autenticado en la petición para uso de los controladores
    req.user = data.user;
    next();
  } catch (err) {
    console.error("Error interno en verificación de token:", err);
    return res.status(500).json({
      error: "Error interno al validar credenciales de seguridad.",
    });
  }
}

module.exports = { verificarAutenticacion };