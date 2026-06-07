const express = require("express");
const router = express.Router();

const inventoryController = require("../controllers/inventory.controller");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get(
  "/",
  authorizeRoles("Admin", "Sales", "Viewer"),
  inventoryController.getInventory
);

module.exports = router;