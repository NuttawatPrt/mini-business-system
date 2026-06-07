<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-icon">MB</div>
        <div>
          <h2>MiniBiz</h2>
          <p>ERP System</p>
        </div>
      </div>

      <nav>
        <RouterLink to="/">Dashboard</RouterLink>
        <RouterLink v-if="canViewProducts" to="/products">Products</RouterLink>
        <RouterLink v-if="canViewCustomers" to="/customers">Customers</RouterLink>
        <RouterLink v-if="canViewSalesOrders" to="/sales-orders">Sales Orders</RouterLink>
        <RouterLink v-if="canViewInventory" to="/inventory">Inventory</RouterLink>
      </nav>

      <div class="user-box">
        <p>{{ user?.name }}</p>
        <small>{{ user?.role }}</small>
        <button @click="logout">Logout</button>
      </div>
    </aside>

    <main class="content">
      <RouterView />

      <footer class="app-footer">
        MiniBiz ERP System © 2026
      </footer>
    </main>

  </div>
</template>

<script setup>
import { useRouter } from "vue-router";
import { computed } from "vue";
import { getCurrentUser, getCurrentRole } from "../../utils/auth";

const user = getCurrentUser();
const role = getCurrentRole();

const canViewProducts = computed(() => role === "Admin");
const canViewCustomers = computed(() => role === "Admin" || role === "Sales");
const canViewSalesOrders = computed(() => role === "Admin" || role === "Sales");
const canViewInventory = computed(() => role === "Admin" || role === "Sales");

const router = useRouter();

const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  router.push("/login");
};
</script>

<style scoped>
.app-layout {
  display: flex;
  min-height: 100vh;
  background: #f3f4f6;
}

.sidebar {
  width: 260px;
  background: #0f172a;
  color: white;
  padding: 24px 18px;
  display: flex;
  flex-direction: column;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 36px;
}

.brand-icon {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.brand h2 {
  margin: 0;
  font-size: 20px;
}

.brand p {
  margin: 2px 0 0;
  color: #94a3b8;
  font-size: 13px;
}

nav {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

nav a {
  color: #cbd5e1;
  text-decoration: none;
  padding: 12px 14px;
  border-radius: 12px;
  font-weight: 500;
}

nav a:hover,
nav a.router-link-active {
  background: #1e293b;
  color: white;
}

.user-box {
  border-top: 1px solid #1e293b;
  padding-top: 18px;
}

.user-box p {
  margin: 0;
  font-weight: 700;
}

.user-box small {
  color: #94a3b8;
}

.user-box button {
  width: 100%;
  margin-top: 14px;
  background: #dc2626;
  color: white;
  border: none;
  padding: 10px;
  border-radius: 10px;
  cursor: pointer;
}

.content {
  flex: 1;
  padding: 32px;
  overflow-x: auto;
}

.app-footer {
  margin-top: 40px;
  padding: 24px 0;
  text-align: center;
  color: #64748b;
  font-size: 14px;
}
</style>