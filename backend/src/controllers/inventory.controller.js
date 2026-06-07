const fs = require("fs");
const path = require("path");

const movementPath = path.join(__dirname, "../../data/stock-movements.json");
const productPath = path.join(__dirname, "../../data/products.json");

const readMovements = () => {
  const data = fs.readFileSync(movementPath, "utf8");
  return JSON.parse(data);
};

const readProducts = () => {
  const data = fs.readFileSync(productPath, "utf8");
  return JSON.parse(data);
};

exports.getInventory = (req, res) => {
  const products = readProducts();
  const movements = readMovements();

  res.json({
    products,
    movements,
  });
};