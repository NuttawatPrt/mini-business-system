<template>
  <div v-if="loading" class="loading">
    Loading dashboard...
  </div>
  
  <div v-else>
    <div class="page-header">
      <div class="page-title">
        <h1>Dashboard</h1>
        <p>Overview of your business operations</p>
      </div>
    </div>

    <div class="stats">
      <div class="card stat-card">
        <span>Total Products</span>
        <strong>{{ dashboard.kpi.totalProducts }}</strong>
      </div>

      <div class="card stat-card">
        <span>Total Customers</span>
        <strong>{{ dashboard.kpi.totalCustomers }}</strong>
      </div>

      <div class="card stat-card">
        <span>Total Sales Orders</span>
        <strong>{{ dashboard.kpi.totalSalesOrders }}</strong>
      </div>

      <div class="card stat-card">
        <span>Total Revenue</span>
        <strong>{{ dashboard.kpi.totalRevenue.toLocaleString() }}</strong>
      </div>
    </div>

    <div class="chart-grid">
      <div class="card chart-card">
        <h2>Sales Revenue Trend</h2>
        <div class="chart-wrapper">
            <Line :data="salesChartData" :options="chartOptions" />
        </div>
      </div>

      <div class="card chart-card">
        <h2>Order Status</h2>
        <div class="chart-wrapper doughnut-wrapper">
            <Doughnut :data="statusChartData" :options="chartOptions" />
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      <div class="card recent-card table-wrapper">
        <h2>Recent Sales Orders</h2>

        <table>
          <thead>
            <tr>
              <th>Order No</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="order in dashboard.recentSalesOrders" :key="order.id">
              <td>{{ order.orderNo }}</td>
              <td>{{ order.customer }}</td>
              <td>{{ order.date }}</td>
              <td>{{ Number(order.total || 0).toLocaleString() }}</td>
              <td>
                <span :class="['status', order.status.toLowerCase()]">
                  {{ order.status }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="card recent-card table-wrapper">
        <h2>Recent Stock Movements</h2>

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
            <tr v-for="movement in dashboard.recentMovements" :key="movement.id">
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

    <div class="card recent-card table-wrapper">
      <h2>Low Stock Products</h2>

      <table>
        <thead>
          <tr>
            <th>Product</th>
            <th>Stock</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="product in dashboard.lowStockProducts" :key="product.id">
            <td>{{ product.name }}</td>
            <td>{{ product.stock }}</td>
          </tr>

          <tr v-if="dashboard.lowStockProducts.length === 0">
            <td colspan="2">No low stock products</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { computed, onMounted, reactive, ref } from "vue";
import { Doughnut, Line } from "vue-chartjs";
import api from "../services/api";

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend
);

const dashboard = reactive({
  kpi: {
    totalProducts: 0,
    totalCustomers: 0,
    totalSalesOrders: 0,
    totalRevenue: 0,
  },
  charts: {
    salesByDate: [],
    orderStatus: {
      Draft: 0,
      Confirmed: 0,
      Cancelled: 0,
    },
  },
  lowStockProducts: [],
  recentSalesOrders: [],
  recentMovements: [],
});

const salesChartData = computed(() => ({
  labels: dashboard.charts.salesByDate.map((item) => item.date),
  datasets: [
    {
        label: "Revenue",
        data: dashboard.charts.salesByDate.map((item) => item.total),
        tension: 0.35,
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59,130,246,0.2)",
        fill: true,
        borderWidth: 3,
    },
  ],
}));

const statusChartData = computed(() => ({
  labels: ["Draft", "Confirmed", "Cancelled"],
  datasets: [
    {
      data: [
        dashboard.charts.orderStatus.Draft,
        dashboard.charts.orderStatus.Confirmed,
        dashboard.charts.orderStatus.Cancelled,
      ],
      backgroundColor: [
      "#f59e0b",
      "#10b981",
      "#ef4444",
      ],
      borderWidth: 0,
      radius: "75%",
    },
  ],
}));

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
    },
  },
};

const loading = ref(true);

const fetchDashboard = async () => {
  loading.value = true;

  try {
    const res = await api.get("/dashboard");

    dashboard.kpi = res.data.kpi;
    dashboard.charts = res.data.charts;
    dashboard.lowStockProducts = res.data.lowStockProducts;
    dashboard.recentSalesOrders = res.data.recentSalesOrders;
    dashboard.recentMovements = res.data.recentMovements;
  } finally {
    loading.value = false;
  }
};

onMounted(fetchDashboard);
</script>

<style scoped>
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 24px;
}

.stat-card {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.stat-card span {
  color: #6b7280;
  font-size: 14px;
}

.stat-card strong {
  font-size: 30px;
}

.chart-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 28px;
  margin-bottom: 32px;
  align-items: stretch;
}

.chart-card {
  height: 420px;
  padding: 24px;
  overflow: hidden;
}

.chart-wrapper {
  height: 280px;
  position: relative;
}

.doughnut-wrapper {
  height: 260px;
}

.chart-card h2,
.recent-card h2 {
  margin-bottom: 16px;
}

@media (max-width: 1200px) {
  .chart-grid,
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .chart-card {
    height: 400px;
  }
}

@media (max-width: 1024px) {
  .stats,
  .summary-grid,
  .chart-grid,
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.movement-out {
  background: #fee2e2;
  color: #991b1b;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.table-wrapper {
  overflow-x: auto;
}
</style>