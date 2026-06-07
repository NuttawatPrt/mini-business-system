<template>
  <div>
    <div class="page-header">
      <h1>Customers</h1>
      <button class="btn btn-primary" v-if="canManage" @click="showModal = true">Add Customer</button>
    </div>

    <div class="table-card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Type</th>
            <th>Status</th>
            <th v-if="canManage">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="customer in customers" :key="customer.id">
            <td>{{ customer.name }}</td>
            <td>{{ customer.email }}</td>
            <td>{{ customer.phone }}</td>
            <td>{{ customer.type }}</td>
            <td>
              <span :class="['status', customer.active ? 'active' : 'inactive']">
                {{ customer.active ? "Active" : "Inactive" }}
              </span>
            </td>
            <td v-if="canManage">
              <button class="btn btn-primary" @click="editCustomer(customer)">Edit</button>
              <button class="btn btn-danger" @click="deleteCustomer(customer.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal-backdrop">
      <div class="modal">
        <h2>{{ editingId ? "Edit Customer" : "Add Customer" }}</h2>

        <div class="form-group">
          <label>Name</label>
          <input v-model="form.name" type="text" />
        </div>

        <div class="form-group">
          <label>Email</label>
          <input v-model="form.email" type="email" />
        </div>

        <div class="form-group">
          <label>Phone</label>
          <input v-model="form.phone" type="text" />
        </div>

        <div class="form-group">
          <label>Type</label>
          <select v-model="form.type">
            <option>Company</option>
            <option>Individual</option>
          </select>
        </div>

        <div class="checkbox">
          <input v-model="form.active" type="checkbox" />
          <label>Active</label>
        </div>

        <div class="modal-actions">
          <button class="btn btn-muted" @click="closeModal">Cancel</button>
          <button class="btn btn-success" @click="saveCustomer">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import api from "../services/api";
import { canManageCustomers } from "../utils/permissions";

const canManage = canManageCustomers();

const customers = ref([]);
const showModal = ref(false);
const editingId = ref(null);

const form = reactive({
  name: "",
  email: "",
  phone: "",
  type: "Company",
  active: true,
});

const fetchCustomers = async () => {
  const res = await api.get("/customers");
  customers.value = res.data;
};

const resetForm = () => {
  form.name = "";
  form.email = "";
  form.phone = "";
  form.type = "Company";
  form.active = true;
};

const closeModal = () => {
  showModal.value = false;
  editingId.value = null;
  resetForm();
};

const editCustomer = (customer) => {
  editingId.value = customer.id;

  form.name = customer.name;
  form.email = customer.email;
  form.phone = customer.phone;
  form.type = customer.type;
  form.active = customer.active;

  showModal.value = true;
};

const saveCustomer = async () => {
  const payload = {
    name: form.name,
    email: form.email,
    phone: form.phone,
    type: form.type,
    active: form.active,
  };

  if (editingId.value) {
    await api.put(`/customers/${editingId.value}`, payload);
  } else {
    await api.post("/customers", payload);
  }

  await fetchCustomers();
  closeModal();
};

const deleteCustomer = async (id) => {
  await api.delete(`/customers/${id}`);
  await fetchCustomers();
};

onMounted(() => {
  fetchCustomers();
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
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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

.active {
  background: #dcfce7;
  color: #166534;
}

.inactive {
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
  width: 420px;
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

.checkbox {
  display: flex;
  gap: 8px;
  align-items: center;
  margin: 14px 0;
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