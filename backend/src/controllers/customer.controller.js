const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../../data/customers.json");

const readCustomers = () => {
  const data = fs.readFileSync(dataPath, "utf8");
  return JSON.parse(data);
};

const writeCustomers = (customers) => {
  fs.writeFileSync(dataPath, JSON.stringify(customers, null, 2));
};

exports.getCustomers = (req, res) => {
  res.json(readCustomers());
};

exports.createCustomer = (req, res) => {
  const customers = readCustomers();

  const newCustomer = {
    id: Date.now(),
    ...req.body,
  };

  customers.push(newCustomer);
  writeCustomers(customers);

  res.status(201).json(newCustomer);
};

exports.updateCustomer = (req, res) => {
  const id = Number(req.params.id);
  const customers = readCustomers();

  const updatedCustomers = customers.map((customer) =>
    customer.id === id ? { ...customer, ...req.body } : customer
  );

  writeCustomers(updatedCustomers);

  res.json({ message: "Customer updated" });
};

exports.deleteCustomer = (req, res) => {
  const id = Number(req.params.id);
  const customers = readCustomers();

  writeCustomers(customers.filter((customer) => customer.id !== id));

  res.json({ message: "Customer deleted" });
};