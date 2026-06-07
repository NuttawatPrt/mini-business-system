<template>
  <div>
    <div class="page-header">
      <div>
        <h1>Inventory</h1>
        <p>Track product stock levels and stock movements</p>
      </div>
    </div>

    <div class="summary-grid">
      <div class="summary-card">
        <p>Total Products</p>
        <h2>{{ products.length }}</h2>
      </div>

      <div class="summary-card">
        <p>Total Stock Qty</p>
        <h2>{{ totalStock }}</h2>
      </div>

      <div class="summary-card">
        <p>Total Movements</p>
        <h2>{{ movements.length }}</h2>
      </div>
    </div>

    <div class="content-grid">
      <div class="card table-wrapper">
        <h2>Current Stock</h2>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="product in products" :key="product.id">
              <td>{{ product.name }}</td>
              <td>{{ Number(product.price || 0).toLocaleString() }}</td>
              <td>{{ product.stock }}</td>
              <td>
                <span :class="['stock-badge', getStockClass(product.stock)]">
                  {{ getStockStatus(product.stock) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card table-wrapper">
        <h2>Stock Movements</h2>

        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Reference</th>
              <th>Product</th>
              <th>Type</th>
              <th>Qty</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="movement in movements" :key="movement.id">
              <td>{{ movement.date }}</td>
              <td>{{ movement.reference }}</td>
              <td>{{ movement.product }}</td>
              <td>
                <span class="movement-out">{{ movement.type }}</span>
              </td>
              <td>{{ movement.quantity }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import api from "../services/api";

const products = ref([]);
const movements = ref([]);

const totalStock = computed(() => {
  return products.value.reduce((sum, product) => {
    return sum + Number(product.stock || 0);
  }, 0);
});

const fetchInventory = async () => {
  const res = await api.get("/inventory");
  products.value = res.data.products;
  movements.value = res.data.movements;
};

const getStockStatus = (stock) => {
  if (Number(stock) <= 0) return "Out of Stock";
  if (Number(stock) <= 5) return "Low Stock";
  return "Available";
};

const getStockClass = (stock) => {
  if (Number(stock) <= 0) return "out";
  if (Number(stock) <= 5) return "low";
  return "available";
};

onMounted(fetchInventory);
</script>

<style scoped>
.page-header {
  margin-bottom: 24px;
}

.page-header h1 {
  font-size: 32px;
  margin-bottom: 6px;
}

.page-header p {
  color: #64748b;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 18px;
  margin-bottom: 24px;
}

.summary-card,
.card {
  background: white;
  border-radius: 14px;
  padding: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.06);
  border: 1px solid #e5e7eb;
}

.summary-card p {
  color: #64748b;
  margin-bottom: 10px;
}

.summary-card h2 {
  font-size: 30px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
}

.card h2 {
  margin-bottom: 16px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th {
  background: #f8fafc;
  color: #475569;
  font-size: 13px;
}

th,
td {
  text-align: left;
  padding: 14px;
  border-bottom: 1px solid #e5e7eb;
}

.stock-badge,
.movement-out {
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.available {
  background: #dcfce7;
  color: #166534;
}

.low {
  background: #fef3c7;
  color: #92400e;
}

.out {
  background: #fee2e2;
  color: #991b1b;
}

.movement-out {
  background: #fee2e2;
  color: #991b1b;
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