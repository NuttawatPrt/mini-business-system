const bcrypt = require("bcrypt");

const run = async () => {
  console.log("admin123:", await bcrypt.hash("admin123", 10));
  console.log("sales123:", await bcrypt.hash("sales123", 10));
  console.log("viewer123:", await bcrypt.hash("viewer123", 10));
};

run();