const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const shiftRoutes = require("./routes/shift");
const adminRoutes = require("./routes/admin");
const authRoute = require("./routes/auth");
const swapRoutes = require("./routes/swap");

const app = express();

app.use(cors());
app.use(express.json());

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);
app.use("/api", shiftRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", authRoute);
app.use("/api/swap", swapRoutes);

app.use((err, req, res, next) => {
  console.log(err);

  res.status(err.statusCode || 500).json({
    message: err.message || "Internal Server Error",
  });
});

module.exports = app;
