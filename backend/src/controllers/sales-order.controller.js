const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../../data/sales-orders.json");
const productDataPath = path.join(__dirname, "../../data/products.json");
const stockMovementPath = path.join(__dirname, "../../data/stock-movements.json");

const readStockMovements = () => {
  const data = fs.readFileSync(stockMovementPath, "utf8");
  return JSON.parse(data);
};

const writeStockMovements = (movements) => {
  fs.writeFileSync(
    stockMovementPath,
    JSON.stringify(movements, null, 2)
  );
};

const readProducts = () => {
  const data = fs.readFileSync(productDataPath, "utf8");
  return JSON.parse(data);
};

const writeProducts = (products) => {
  fs.writeFileSync(productDataPath, JSON.stringify(products, null, 2));
};

const readSalesOrders = () => {
  const data = fs.readFileSync(dataPath, "utf8");
  return JSON.parse(data);
};

const writeSalesOrders = (orders) => {
  fs.writeFileSync(dataPath, JSON.stringify(orders, null, 2));
};

exports.getSalesOrders = (req, res) => {
  res.json(readSalesOrders());
};

exports.createSalesOrder = (req, res) => {
  const orders = readSalesOrders();
  const { customer, date, lines } = req.body;

  if (!customer || !date) {
    return res.status(400).json({ message: "Customer and date are required" });
  }

  if (!Array.isArray(lines) || lines.length === 0) {
    return res.status(400).json({ message: "Sales order lines are required" });
  }

  const orderLines = lines.map((line, index) => {
    const quantity = Number(line.quantity);
    const unitPrice = Number(line.unitPrice);

    if (!line.product || quantity <= 0) {
      throw new Error(`Invalid order line at row ${index + 1}`);
    }

    return {
      id: Date.now() + index,
      product: line.product,
      quantity,
      unitPrice,
      subtotal: quantity * unitPrice,
    };
  });

  const total = orderLines.reduce((sum, line) => sum + line.subtotal, 0);

  const newOrder = {
    id: Date.now(),
    orderNo: `SO${String(orders.length + 1).padStart(4, "0")}`,
    customer,
    date,
    lines: orderLines,
    total,
    status: "Draft",
  };

  orders.push(newOrder);
  writeSalesOrders(orders);

  res.status(201).json(newOrder);
};

exports.deleteSalesOrder = (req, res) => {
  const id = Number(req.params.id);
  const orders = readSalesOrders();

  const order = orders.find((item) => item.id === id);

  if (!order) {
    return res.status(404).json({ message: "Sales order not found" });
  }

  if (order.status === "Confirmed") {
    return res.status(400).json({
      message: "Confirmed sales order cannot be deleted",
    });
  }

  writeSalesOrders(orders.filter((order) => order.id !== id));

  res.json({ message: "Sales order deleted" });
};

exports.updateSalesOrderStatus = (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const orders = readSalesOrders();
  const products = readProducts();

  const order = orders.find((item) => item.id === id);

  if (!order) {
    return res.status(404).json({ message: "Sales order not found" });
  }

  if (order.status === "Confirmed") {
    return res.status(400).json({
      message: "Confirmed order cannot be changed",
    });
  }

  if (status === "Confirmed") {

  const movements = readStockMovements();

  for (const line of order.lines) {
    const product = products.find(
      (item) => item.name === line.product
    );

    if (!product) {
      return res.status(404).json({
        message: `Product not found: ${line.product}`,
      });
    }

    if (Number(product.stock) < Number(line.quantity)) {
      return res.status(400).json({
        message: `Not enough stock for ${line.product}`,
      });
    }
  }

  for (const [index, line] of order.lines.entries()) {

    const product = products.find(
      (item) => item.name === line.product
    );

    product.stock =
      Number(product.stock) - Number(line.quantity);

    movements.push({
      id: Date.now() + index,
      date: new Date().toISOString().split("T")[0],
      type: "OUT",
      reference: order.orderNo,
      product: line.product,
      quantity: Number(line.quantity),
    });
  }

  writeProducts(products);
  writeStockMovements(movements);
}

  const updatedOrders = orders.map((item) =>
    item.id === id ? { ...item, status } : item
  );

  writeSalesOrders(updatedOrders);

  res.json({ message: "Sales order status updated" });
};