<template>
  <div class="login-page">
    <div class="login-card">
      <div class="brand">
        <div class="logo">MB</div>
        <div>
          <h1>MiniBiz</h1>
          <p>Business Operations System</p>
        </div>
      </div>

      <div class="form">
        <label>Email</label>
        <input v-model="email" type="email" placeholder="admin@minibiz.com" />

        <label>Password</label>
        <input v-model="password" type="password" placeholder="Enter password" />

        <button @click="login">Login</button>
      </div>

      <div class="hint">
        <p>Admin: admin@minibiz.com / admin123</p>
        <p>Sales: sales@minibiz.com / sales123</p>
        <p>Viewer: viewer@minibiz.com / viewer123</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const email = ref("");
const password = ref("");

const login = async () => {
  try {
    const res = await api.post("/auth/login", {
      email: email.value,
      password: password.value,
    });

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    router.push("/");
  } catch (error) {
    alert(error.response?.data?.message || "Login failed");
  }
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #111827, #374151);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.login-card {
  width: 420px;
  background: white;
  border-radius: 18px;
  padding: 32px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}

.brand {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-bottom: 28px;
}

.logo {
  width: 52px;
  height: 52px;
  background: #1f2937;
  color: white;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
}

.brand h1 {
  margin: 0;
}

.brand p {
  margin: 4px 0 0;
  color: #6b7280;
}

.form {
  display: flex;
  flex-direction: column;
}

.form label {
  font-size: 14px;
  margin-bottom: 6px;
  color: #374151;
}

.form input {
  padding: 12px 14px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  margin-bottom: 16px;
}

.form button {
  margin-top: 8px;
  padding: 12px;
  border: none;
  border-radius: 10px;
  background: #1f2937;
  color: white;
  cursor: pointer;
  font-weight: 600;
}

.hint {
  margin-top: 20px;
  padding: 12px;
  background: #f3f4f6;
  border-radius: 10px;
  font-size: 12px;
  color: #4b5563;
}

.hint p {
  margin: 4px 0;
}

@media (max-width: 1024px) {
  .stats,
  .summary-grid,
  .chart-grid,
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.table-wrapper {
  overflow-x: auto;
}
</style>