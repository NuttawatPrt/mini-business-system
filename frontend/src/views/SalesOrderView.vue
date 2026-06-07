<template>
  <div>
    <div class="page-header">
      <h1>Sales Orders</h1>
      <button class="btn btn-primary" v-if="canManage" @click="showModal = true">
        Create Sales Order
      </button>
    </div>

    <div class="table-card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Order No</th>
            <th>Customer</th>
            <th>Date</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
            <th v-if="canManage">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="order in salesOrders" :key="order.id">
            <td>{{ order.orderNo }}</td>
            <td>{{ order.customer }}</td>
            <td>{{ order.date }}</td>
            <td>
              <div v-if="order.lines?.length">
                <div v-for="line in order.lines" :key="line.id">
                  {{ line.product }} x {{ line.quantity }}
                </div>
              </div>
              <span v-else>-</span>
            </td>
            <td>{{ Number(order.total || 0).toLocaleString() }}</td>
            <td>
              <span :class="['status', order.status.toLowerCase()]">
                {{ order.status }}
              </span>
            </td>
            <td v-if="canManage">
              <button
                v-if="order.status === 'Draft'"
                class="btn btn-success"
                @click="updateStatus(order.id, 'Confirmed')"
              >
                Confirm
              </button>

              <button
                v-if="order.status !== 'Cancelled'"
                class="btn btn-warning"
                @click="updateStatus(order.id, 'Cancelled')"
              >
                Cancel
              </button>

              <button class="btn btn-danger" @click="deleteSalesOrder(order.id)">
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal-backdrop">
      <div class="modal">
        <h2>Create Sales Order</h2>

        <div class="form-group">
          <label>Customer</label>
          <select v-model="form.customer">
            <option value="">Select Customer</option>
            <option
              v-for="customer in customers"
              :key="customer.id"
              :value="customer.name"
            >
              {{ customer.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label>Order Date</label>
          <input v-model="form.date" type="date" />
        </div>

        <div class="order-lines">
          <div class="line-header">
            <h3>Order Lines</h3>
            <button class="btn btn-primary" @click="addLine">+ Add Line</button>
          </div>

          <div
            class="line-row"
            v-for="(line, index) in form.lines"
            :key="index"
          >
            <div class="form-group">
              <label>Product</label>
              <select v-model="line.product" @change="setLineProductPrice(line)">
                <option value="">Select Product</option>
                <option
                  v-for="product in products"
                  :key="product.id"
                  :value="product.name"
                >
                  {{ product.name }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Unit Price</label>
              <input v-model.number="line.unitPrice" type="number" readonly />
            </div>

            <div class="form-group">
              <label>Quantity</label>
              <input v-model.number="line.quantity" type="number" min="1" />
            </div>

            <div class="line-subtotal">
              {{ getLineSubtotal(line).toLocaleString() }}
            </div>

            <button
              class="btn btn-danger"
              v-if="form.lines.length > 1"
              @click="removeLine(index)"
            >
              Remove
            </button>
          </div>
        </div>

        <div class="total-box">
          Total: {{ totalAmount.toLocaleString() }}
        </div>

        <div class="modal-actions">
          <button class="btn btn-muted" @click="closeModal">Cancel</button>
          <button class="btn btn-success" @click="createSalesOrder">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import api from "../services/api";
import { canManageSalesOrders } from "../utils/permissions";

const canManage = canManageSalesOrders();

const showModal = ref(false);

const customers = ref([]);
const products = ref([]);
const salesOrders = ref([]);

const getDefaultLine = () => ({
  product: "",
  unitPrice: 0,
  quantity: 1,
});

const form = reactive({
  customer: "",
  date: "",
  lines: [getDefaultLine()],
});

const getLineSubtotal = (line) => {
  return Number(line.unitPrice || 0) * Number(line.quantity || 0);
};

const totalAmount = computed(() => {
  return form.lines.reduce((sum, line) => {
    return sum + getLineSubtotal(line);
  }, 0);
});

const fetchCustomers = async () => {
  const res = await api.get("/customers");
  customers.value = res.data;
};

const fetchProducts = async () => {
  const res = await api.get("/products");
  products.value = res.data;
};

const fetchSalesOrders = async () => {
  const res = await api.get("/sales-orders");
  salesOrders.value = res.data;
};

const setLineProductPrice = (line) => {
  const product = products.value.find((item) => item.name === line.product);
  line.unitPrice = product ? Number(product.price) : 0;
};

const addLine = () => {
  form.lines.push(getDefaultLine());
};

const removeLine = (index) => {
  form.lines.splice(index, 1);
};

const resetForm = () => {
  form.customer = "";
  form.date = "";
  form.lines = [getDefaultLine()];
};

const closeModal = () => {
  showModal.value = false;
  resetForm();
};

const createSalesOrder = async () => {
  await api.post("/sales-orders", {
    customer: form.customer,
    date: form.date,
    lines: form.lines,
  });

  await fetchSalesOrders();
  closeModal();
};

const deleteSalesOrder = async (id) => {
  try {
    await api.delete(`/sales-orders/${id}`);
    await fetchSalesOrders();
  } catch (error) {
    alert(error.response?.data?.message || "Something went wrong");
  }
};

const updateStatus = async (id, status) => {
  try {
    await api.put(`/sales-orders/${id}/status`, {
      status,
    });

    await fetchSalesOrders();
  } catch (error) {
    alert(error.response?.data?.message || "Something went wrong");
  }
};

onMounted(async () => {
  await fetchCustomers();
  await fetchProducts();
  await fetchSalesOrders();
});
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.table-card,
.modal {
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  text-align: left;
  padding: 14px 12px;
  border-bottom: 1px solid #e5e7eb;
}

th {
  color: #6b7280;
  font-size: 14px;
}

.status {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
}

.draft {
  background: #f3f4f6;
  color: #374151;
}

.confirmed {
  background: #dbeafe;
  color: #1d4ed8;
}

.cancelled {
  background: #fee2e2;
  color: #991b1b;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.25);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 50;
}

.modal {
  width: 900px;
  max-height: 90vh;
  overflow-y: auto;
}

.form-group {
  margin-bottom: 14px;
}

.form-group label {
  display: block;
  margin-bottom: 6px;
  font-size: 14px;
}

.form-group input,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
}

.order-lines {
  margin-top: 20px;
}

.line-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.line-row {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr 1fr auto;
  gap: 12px;
  align-items: end;
  margin-bottom: 12px;
  padding: 12px;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
}

.line-subtotal {
  padding: 10px 12px;
  background: #f9fafb;
  border-radius: 8px;
  font-weight: bold;
  margin-bottom: 14px;
}

.total-box {
  background: #f3f4f6;
  padding: 14px;
  border-radius: 8px;
  font-weight: bold;
  margin: 16px 0;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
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