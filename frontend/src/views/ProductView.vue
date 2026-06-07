<template>
  <div>
    <div class="page-header">
      <h1>Products</h1>
      <button class="btn btn-primary" v-if="canManage" @click="showModal = true">Add Product</button>
    </div>

    <div class="table-card table-wrapper">
      <table>
        <thead>
          <tr>
            <th v-if="canManage">Actions</th>
            <th>SKU</th>
            <th>Product Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="product in products" :key="product.id">
            <td>{{ product.sku }}</td>
            <td>{{ product.name }}</td>
            <td>{{ product.category }}</td>
            <td>{{ product.price.toLocaleString() }}</td>
            <td>{{ product.stock }}</td>
            <td>
              <span :class="['status', product.active ? 'active' : 'inactive']">
                {{ product.active ? 'Active' : 'Inactive' }}
              </span>
            </td>
            <td v-if="canManage">
              <button class="btn btn-primary" @click="editProduct(product)">Edit</button>
              <button class="btn btn-danger" @click="deleteProduct(product.id)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showModal" class="modal-backdrop">
      <div class="modal">
        <h2>Add Product</h2>

        <div class="form-group">
          <label>SKU</label>
          <input v-model="form.sku" type="text" />
        </div>

        <div class="form-group">
          <label>Product Name</label>
          <input v-model="form.name" type="text" />
        </div>

        <div class="form-group">
          <label>Category</label>
          <input v-model="form.category" type="text" />
        </div>

        <div class="form-group">
          <label>Price</label>
          <input v-model.number="form.price" type="number" />
        </div>

        <div class="form-group">
          <label>Stock</label>
          <input v-model.number="form.stock" type="number" />
        </div>

        <div class="checkbox">
          <input v-model="form.active" type="checkbox" />
          <label>Active</label>
        </div>

        <div class="modal-actions">
          <button class="btn btn-muted" @click="closeModal">Cancel</button>
          <button class="btn btn-success" @click="saveProduct">Save</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import api from "../services/api";
import { canManageProducts } from "../utils/permissions";

const canManage = canManageProducts();

const editingId = ref(null);

const editProduct = (product) => {
  editingId.value = product.id;

  form.sku = product.sku;
  form.name = product.name;
  form.category = product.category;
  form.price = product.price;
  form.stock = product.stock;
  form.active = product.active;

  showModal.value = true;
};

const saveProduct = async () => {
  if (editingId.value) {
    await api.put(`/products/${editingId.value}`, {
      sku: form.sku,
      name: form.name,
      category: form.category,
      price: form.price,
      stock: form.stock,
      active: form.active,
    });
  } else {
    await api.post("/products", {
      sku: form.sku,
      name: form.name,
      category: form.category,
      price: form.price,
      stock: form.stock,
      active: form.active,
    });
  }

  await fetchProducts();
  closeModal();
};

const deleteProduct = async (id) => {
  await api.delete(`/products/${id}`);
  await fetchProducts();
};

const showModal = ref(false);

const products = ref([]);

const fetchProducts = async () => {
  const res = await api.get("/products");
  products.value = res.data;
};

onMounted(() => {
  fetchProducts();
});

const form = reactive({
  sku: "",
  name: "",
  category: "",
  price: 0,
  stock: 0,
  active: true,
});

const resetForm = () => {
  form.sku = "";
  form.name = "";
  form.category = "";
  form.price = 0;
  form.stock = 0;
  form.active = true;
};

const closeModal = () => {
  showModal.value = false;
  editingId.value = null;
  resetForm();
};

const addProduct = () => {
  products.value.push({
    id: Date.now(),
    sku: form.sku,
    name: form.name,
    category: form.category,
    price: form.price,
    stock: form.stock,
    active: form.active,
  });

  closeModal();
};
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

.form-group input {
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