import React, { useEffect, useState } from 'react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';
const BACKEND_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

const DRAFT_KEY = 'admin_product_draft';

const emptyForm = {
  name: '',
  category_id: '',
  price: '',
  comparePrice: '',
  description: '',
  stock: '',
  image: null,
};

// Note: File objects (the selected image) can't be saved to localStorage,
// so the draft only ever stores the text fields + which product (if any) is being edited.
const loadDraft = () => {
  try {
    const saved = localStorage.getItem(DRAFT_KEY);
    if (!saved) return null;
    return JSON.parse(saved);
  } catch {
    return null;
  }
};

const saveDraft = (form, editingId) => {
  try {
    const { image, ...rest } = form;
    localStorage.setItem(DRAFT_KEY, JSON.stringify({ form: rest, editingId }));
  } catch {
    // localStorage can fail (private browsing, quota) — draft saving is a nice-to-have, so ignore errors
  }
};

const clearDraft = () => {
  localStorage.removeItem(DRAFT_KEY);
};

const resolveImageUrl = (product) => {
  const first = product.images && product.images[0];
  if (!first || !first.url) return '';
  return first.url.startsWith('http') ? first.url : `${BACKEND_ORIGIN}${first.url}`;
};

const AdminProducts = () => {
  const draft = loadDraft();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(() => (draft ? { ...emptyForm, ...draft.form } : emptyForm));
  const [editingId, setEditingId] = useState(() => draft?.editingId ?? null);
  const [submitting, setSubmitting] = useState(false);
  const [draftRestored] = useState(() => !!draft);

  const token = localStorage.getItem('token');
  const authHeader = { Authorization: `Bearer ${token}` };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/products?limit=100`);
      if (!res.ok) throw new Error('Failed to load products');
      const data = await res.json();
      setProducts(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/categories`);
      if (!res.ok) throw new Error('Failed to load categories');
      const data = await res.json();
      const list = data.data || data.categories || [];
      setCategories(list);
      if (list.length > 0) {
        setForm((prev) => ({ ...prev, category_id: prev.category_id || list[0].id }));
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // Persist the draft any time the text fields or edit target change (image excluded — see loadDraft)
  useEffect(() => {
    const isBlank =
      !editingId &&
      !form.name &&
      !form.category_id &&
      !form.price &&
      !form.comparePrice &&
      !form.description &&
      !form.stock;

    if (isBlank) {
      clearDraft();
    } else {
      saveDraft(form, editingId);
    }
  }, [form, editingId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      setForm({ ...form, image: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const resetForm = () => {
    setForm({ ...emptyForm, category_id: categories[0]?.id || '' });
    setEditingId(null);
    clearDraft();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const fd = new FormData();
    fd.append('name', form.name);
    fd.append('category', form.category_id);
    fd.append('price', form.price);
    if (form.comparePrice) fd.append('comparePrice', form.comparePrice);
    fd.append('description', form.description || '');
    fd.append('stock', form.stock || 0);
    // Field name must be "images" to match uploadMultiple on the backend
    if (form.image) fd.append('images', form.image);

    try {
      const url = editingId
        ? `${API_BASE}/products/${editingId}`
        : `${API_BASE}/products`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: authHeader, // don't set Content-Type manually with FormData
        body: fd,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'Failed to save product');
      }

      resetForm();
      fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      category_id: product.category?.id || categories[0]?.id || '',
      price: product.price || '',
      comparePrice: product.comparePrice || '',
      description: product.description || '',
      stock: product.stock ?? '',
      image: null,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: 'DELETE',
        headers: authHeader,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || 'Failed to delete product');

      // Products that have already been purchased can't be hard-deleted —
      // the backend hides them instead so existing orders still resolve them.
      if (data.softDeleted) {
        window.alert(
          data.message ||
            'This product has been purchased before, so it was hidden from the store instead of being permanently deleted.'
        );
      }

      fetchProducts();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-section">
      <h1 className="admin-section-title">Products</h1>
    <form className="admin-form" onSubmit={handleSubmit}>
        <div className="admin-form-row">
          <input
            type="text"
            name="name"
            placeholder="Product name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <select name="category_id" value={form.category_id} onChange={handleChange} required>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div className="admin-form-row">
          <input
            type="number"
            name="price"
            placeholder="Price (Rs.)"
            value={form.price}
            onChange={handleChange}
            required
            min="0"
          />
          <input
            type="number"
            name="comparePrice"
            placeholder="Compare-at price (optional)"
            value={form.comparePrice}
            onChange={handleChange}
            min="0"
          />
        </div>
        <div className="admin-form-row">
          <input
            type="text"
            name="description"
            placeholder="Short description"
            value={form.description}
            onChange={handleChange}
          />
          <input
            type="number"
            name="stock"
            placeholder="Stock quantity"
            value={form.stock}
            onChange={handleChange}
            min="0"
            required
          />
        </div>
        <div className="admin-form-row">
          <input type="file" name="image" accept="image/*" onChange={handleChange} />
        </div>

        {error && <p className="admin-error">{error}</p>}

        <div className="admin-form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? 'Saving...' : editingId ? 'Update Product' : 'Add Product'}
          </button>
          {editingId && (
            <button type="button" className="admin-cancel-btn" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <p className="admin-loading">Loading products...</p>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id}>
                <td>
                  <img src={resolveImageUrl(p)} alt={p.name} className="admin-table-img" />
                </td>
                <td>{p.name}</td>
                <td>{p.category?.name || '-'}</td>
                <td>Rs. {Number(p.price || 0).toLocaleString('en-IN')}</td>
                <td>{p.stock ?? 0}</td>
                <td>
                  <button className="admin-edit-btn" onClick={() => handleEdit(p)}>
                    Edit
                  </button>
                  <button
                    className="admin-delete-btn"
                    onClick={() => handleDelete(p.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminProducts;