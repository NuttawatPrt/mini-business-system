require("dotenv").config();

const PORT = process.env.PORT || 5000;

const authRoutes = require("./src/routes/auth.routes");

const { authenticate, } = require("./src/middleware/auth.middleware");
const { authorizeRoles } = require("./src/middleware/role.middleware");

const express = require("express");
const cors = require("cors");

const dashboardRoutes = require("./src/routes/dashboard.routes");
const productRoutes = require("./src/routes/product.routes");
const customerRoutes = require("./src/routes/customer.routes");
const salesOrderRoutes = require("./src/routes/sales-order.routes");
const inventoryRoutes = require("./src/routes/inventory.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "MiniBiz API is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", authenticate, dashboardRoutes);
app.use("/api/products", authenticate, productRoutes);
app.use("/api/customers", authenticate, customerRoutes);
app.use("/api/sales-orders", authenticate, salesOrderRoutes);
app.use("/api/inventory", authenticate, inventoryRoutes);

app.listen(PORT, () => {
  console.log("Server running on port ${PORT}");
});