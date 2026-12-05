const express = require("express");
const app = express();
const healthRoutes = require("./routes/health.routes");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/health", healthRoutes);

module.exports = app;
