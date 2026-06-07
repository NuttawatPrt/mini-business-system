const express = require("express");
const router = express.Router();

const productController = require("../controllers/product.controller");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get(
  "/",
  authorizeRoles("Admin", "Sales", "Viewer"),
  productController.getProducts
);

router.post(
  "/",
  authorizeRoles("Admin"),
  productController.createProduct
);

router.put(
  "/:id",
  authorizeRoles("Admin"),
  productController.updateProduct
);

router.delete(
  "/:id",
  authorizeRoles("Admin"),
  productController.deleteProduct
);

module.exports = router;