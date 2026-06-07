import { createRouter, createWebHistory } from "vue-router";

import LayoutView from "../views/LayoutView.vue";
import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";
import ProductView from "../views/ProductView.vue";
import CustomerView from "../views/CustomerView.vue";
import SalesOrderView from "../views/SalesOrderView.vue";
import InventoryView from "../views/InventoryView.vue";

const getUser = () => {
  return JSON.parse(localStorage.getItem("user") || "null");
};

const canAccess = (path, role) => {
  const permissions = {
    Admin: ["/", "/products", "/customers", "/sales-orders", "/inventory"],
    Sales: ["/", "/customers", "/sales-orders", "/inventory"],
    Viewer: ["/"],
  };

  return permissions[role]?.includes(path);
};

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/",
      component: LayoutView,
      children: [
        {
          path: "",
          name: "dashboard",
          component: DashboardView,
        },
        {
          path: "products",
          name: "products",
          component: ProductView,
        },
        {
          path: "customers",
          name: "customers",
          component: CustomerView,
        },
        {
          path: "sales-orders",
          name: "sales-orders",
          component: SalesOrderView,
        },{
          path: "inventory",
          name: "inventory",
          component: InventoryView,
        },
      ],
    },
    {
      path: "/login",
      name: "login",
      component: LoginView,
    },
  ],
});

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem("token");
  const user = getUser();

  if (to.path !== "/login" && !token) {
    return next("/login");
  }

  if (to.path === "/login" && token) {
    return next("/");
  }

  if (to.path !== "/login" && !canAccess(to.path, user?.role)) {
    return next("/");
  }

  next();
});

export default router;