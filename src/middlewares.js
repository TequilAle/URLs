function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (auth !== "fha5HpDXSXSjKU0QCbdXiz1a") {
    return res.status(401).json({ mensaje: "No autorizado" });
  }
  next();
}

function tokenMiddleware(req, res, next) {
  if (req.method !== "GET") {
    const token = req.headers.token;
    if (token !== "HIZe4D32twWOUP9h0I1IVTlr") {
      return res.status(403).json({ mensaje: "Token inválido" });
    }
  }
  next();
}

module.exports = { authMiddleware, tokenMiddleware };
