const { Router } = require("express");
const {
  register,
  login,
  verify,
  createUrl,
  redirectUrl,
  deactivateUrl,
  activateUrl,
} = require("./controller");

const router = Router();

// Auth
router.post("/auth/register", register);
router.post("/auth/login", login);
router.post("/auth/verify", verify);

// URLs
router.post("/urls", createUrl);
router.get("/url/:shortCode", redirectUrl);
router.patch("/urls/:id/deactivate", deactivateUrl);
router.patch("/urls/:id/activate", activateUrl);

module.exports = router;
