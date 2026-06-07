const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../../data/products.json");

const readProducts = () => {
  const data = fs.readFileSync(dataPath, "utf8");
  return JSON.parse(data);
};

const writeProducts = (products) => {
  fs.writeFileSync(dataPath, JSON.stringify(products, null, 2));
};

exports.getProducts = (req, res) => {
  const products = readProducts();
  res.json(products);
};

exports.createProduct = (req, res) => {
  const products = readProducts();

  const newProduct = {
    id: Date.now(),
    ...req.body,
  };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
};

exports.updateProduct = (req, res) => {
  const id = Number(req.params.id);
  const products = readProducts();

  const updatedProducts = products.map((product) =>
    product.id === id ? { ...product, ...req.body } : product
  );

  writeProducts(updatedProducts);

  res.json({ message: "Product updated" });
};

exports.deleteProduct = (req, res) => {
  const id = Number(req.params.id);
  const products = readProducts();

  const updatedProducts = products.filter((product) => product.id !== id);

  writeProducts(updatedProducts);

  res.json({ message: "Product deleted" });
};