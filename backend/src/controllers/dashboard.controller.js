const fs = require("fs");
const path = require("path");

const salesOrderPath = path.join(__dirname, "../../data/sales-orders.json");
const productPath = path.join(__dirname, "../../data/products.json");
const movementPath = path.join(__dirname, "../../data/stock-movements.json");

const readJson = (filePath) => {
  const data = fs.readFileSync(filePath, "utf8");
  return JSON.parse(data);
};

exports.getDashboard = (req, res) => {
  const salesOrders = readJson(salesOrderPath);
  const products = readJson(productPath);
  const movements = readJson(movementPath);

  const confirmedOrders = salesOrders.filter(
    (order) => order.status === "Confirmed"
  );

  const totalProducts = products.length;
  const totalSalesOrders = salesOrders.length;
  const totalRevenue = confirmedOrders.reduce((sum, order) => {
    return sum + Number(order.total || 0);
  }, 0);

  const totalCustomers = new Set(
    salesOrders.map((order) => order.customer).filter(Boolean)
  ).size;

  const salesByDateMap = {};

  confirmedOrders.forEach((order) => {
    if (!salesByDateMap[order.date]) {
      salesByDateMap[order.date] = 0;
    }

    salesByDateMap[order.date] += Number(order.total || 0);
  });

  const salesByDate = Object.keys(salesByDateMap).map((date) => ({
    date,
    total: salesByDateMap[date],
  }));

  const orderStatus = {
    Draft: salesOrders.filter((order) => order.status === "Draft").length,
    Confirmed: salesOrders.filter((order) => order.status === "Confirmed").length,
    Cancelled: salesOrders.filter((order) => order.status === "Cancelled").length,
  };

  const lowStockProducts = products
    .filter((product) => Number(product.stock || 0) <= 5)
    .map((product) => ({
      id: product.id,
      name: product.name,
      stock: product.stock,
    }));

  const recentSalesOrders = [...salesOrders]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  const recentMovements = [...movements]
    .sort((a, b) => b.id - a.id)
    .slice(0, 5);

  res.json({
    kpi: {
      totalProducts,
      totalCustomers,
      totalSalesOrders,
      totalRevenue,
    },
    charts: {
      salesByDate,
      orderStatus,
    },
    lowStockProducts,
    recentSalesOrders,
    recentMovements,
  });
};