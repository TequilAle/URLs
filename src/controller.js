const bcrypt = require("bcrypt");
const crypto = require("crypto");
const { usuarios, urls } = require("./data");
const store = require("./data");

async function register(req, res) {
  const { nombre, email, contraseña } = req.body;

  const existe = usuarios.find((u) => u.email === email);
  if (existe) {
    return res.status(409).json({ mensaje: "El email ya está registrado" });
  }

  const hash = await bcrypt.hash(contraseña, 10);
  const verificationCode = crypto.randomBytes(3).toString("hex").toUpperCase();

  const usuario = {
    id: crypto.randomUUID(),
    nombre,
    email,
    contraseña: hash,
    isVerified: false,
    verificationCode,
    createdAt: new Date(),
  };

  usuarios.push(usuario);

  res.status(201).json({
    mensaje: "Usuario registrado. Verifica tu email.",
    email,
    verificationCode,
  });
}

async function login(req, res) {
  const { email, contraseña } = req.body;

  const usuario = usuarios.find((u) => u.email === email);
  if (!usuario) {
    return res.status(401).json({ mensaje: "Credenciales inválidas" });
  }

  if (!usuario.isVerified) {
    return res.status(403).json({ mensaje: "Cuenta no verificada" });
  }

  const coincide = await bcrypt.compare(contraseña, usuario.contraseña);
  if (!coincide) {
    return res.status(401).json({ mensaje: "Credenciales inválidas" });
  }

  res.json({
    valido: true,
    mensaje: "Autenticación exitosa",
    usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email },
  });
}

function verify(req, res) {
  const { email, codigo } = req.body;

  const usuario = usuarios.find((u) => u.email === email);
  if (!usuario) {
    return res.status(404).json({ mensaje: "Usuario no encontrado" });
  }

  if (usuario.isVerified) {
    return res.status(400).json({ mensaje: "El usuario ya está verificado" });
  }

  if (usuario.verificationCode !== codigo) {
    return res.status(400).json({ mensaje: "Código inválido" });
  }

  usuario.isVerified = true;
  usuario.verificationCode = null;

  res.json({ mensaje: "Usuario verificado exitosamente" });
}

function createUrl(req, res) {
  const { email, urlOriginal } = req.body;

  const usuario = usuarios.find((u) => u.email === email);
  if (!usuario) {
    return res.status(404).json({ mensaje: "Usuario no encontrado" });
  }

  let shortCode;
  let intentos = 0;

  do {
    const salt = intentos > 0 ? `-${Date.now()}-${intentos}` : "";
    const hash = crypto
      .createHash("sha256")
      .update(urlOriginal + salt)
      .digest("base64url");
    shortCode = hash.slice(0, 7);
    intentos++;
    if (intentos > 10) {
      return res
        .status(500)
        .json({ mensaje: "No se pudo generar un código único" });
    }
  } while (urls.some((u) => u.shortCode === shortCode));

  const nuevaUrl = {
    id: store.urlIdCounter,
    userId: usuario.id,
    urlOriginal,
    shortCode,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  store.incrementId();
  urls.push(nuevaUrl);

  res.status(201).json({
    id: nuevaUrl.id,
    urlOriginal,
    urlCorta: `http://localhost:3000/url/${shortCode}`,
    shortCode,
  });
}

function redirectUrl(req, res) {
  const { shortCode } = req.params;
  const registro = urls.find(
    (u) => u.shortCode === shortCode && u.isActive === true,
  );

  if (!registro) {
    return res.status(404).json({ mensaje: "URL no encontrada o inactiva" });
  }

  return res.redirect(301, registro.urlOriginal);
}

function deactivateUrl(req, res) {
  const id = parseInt(req.params.id);
  const registro = urls.find((u) => u.id === id);

  if (!registro) return res.status(404).json({ mensaje: "URL no encontrada" });
  if (!registro.isActive)
    return res.status(400).json({ mensaje: "La URL ya está inactiva" });

  registro.isActive = false;
  registro.updatedAt = new Date();
  res.json({ mensaje: "URL desactivada", url: registro });
}

function activateUrl(req, res) {
  const id = parseInt(req.params.id);
  const registro = urls.find((u) => u.id === id);

  if (!registro) return res.status(404).json({ mensaje: "URL no encontrada" });
  if (registro.isActive)
    return res.status(400).json({ mensaje: "La URL ya está activa" });

  registro.isActive = true;
  registro.updatedAt = new Date();
  res.json({ mensaje: "URL activada", url: registro });
}

module.exports = {
  register,
  login,
  verify,
  createUrl,
  redirectUrl,
  deactivateUrl,
  activateUrl,
};
