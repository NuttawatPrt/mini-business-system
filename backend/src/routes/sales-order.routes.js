const express = require("express");
const router = express.Router();

const salesOrderController = require("../controllers/sales-order.controller");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get("/", authorizeRoles("Admin", "Sales", "Viewer"), salesOrderController.getSalesOrders);
router.post("/", authorizeRoles("Admin", "Sales"), salesOrderController.createSalesOrder);
router.put("/:id/status", authorizeRoles("Admin", "Sales"), salesOrderController.updateSalesOrderStatus);
router.delete("/:id", authorizeRoles("Admin"), salesOrderController.deleteSalesOrder);

module.exports = router;