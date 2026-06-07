const express = require("express");
const router = express.Router();

const customerController = require("../controllers/customer.controller");
const { authorizeRoles } = require("../middleware/role.middleware");

router.get("/", authorizeRoles("Admin", "Sales", "Viewer"), customerController.getCustomers);
router.post("/", authorizeRoles("Admin", "Sales"), customerController.createCustomer);
router.put("/:id", authorizeRoles("Admin", "Sales"), customerController.updateCustomer);
router.delete("/:id", authorizeRoles("Admin"), customerController.deleteCustomer);

module.exports = router;