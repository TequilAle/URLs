const express = require("express");
const { authMiddleware, tokenMiddleware } = require("./middlewares");
const router = require("./routes");

const app = express();
app.use(express.json());
app.use(authMiddleware);
app.use(tokenMiddleware);
app.use("/", router);

module.exports = app;
