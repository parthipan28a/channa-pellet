"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Edit2,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  X,
  Eye,
  EyeOff,
  RefreshCw,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";
import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
import { formatCurrency } from "@/lib/pricing";

const DEFAULT_IMAGE = "/images/channa-pellet-pouch.png";

interface ProductForm {
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice: number;
  image: string;
  weight: string;
  category: string;
  targetFish: string;
  stock: number;
  ingredients: string;
  benefits: string;
  feedingInstructions: string;
  isActive: boolean;
  isFeatured: boolean;
}

const EMPTY_FORM: ProductForm = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  price: 499,
  originalPrice: 0,
  image: DEFAULT_IMAGE,
  weight: "250g",
  category: "Fish Food",
  targetFish: "Channa (Snakehead)",
  stock: 100,
  ingredients: "",
  benefits: "",
  feedingInstructions: "",
  isActive: true,
  isFeatured: true,
};

function toLines(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function formFromProduct(p: any): ProductForm {
  return {
    name: p.name || "",
    slug: p.slug || "",
    tagline: p.tagline || "",
    description: p.description || "",
    price: Number(p.price) || 0,
    originalPrice: Number(p.originalPrice) || 0,
    image: p.image || DEFAULT_IMAGE,
    weight: p.weight || "250g",
    category: p.category || "Fish Food",
    targetFish: p.targetFish || "",
    stock: Number(p.stock) || 0,
    ingredients: Array.isArray(p.ingredients) ? p.ingredients.join(", ") : "",
    benefits: Array.isArray(p.benefits) ? p.benefits.join("\n") : "",
    feedingInstructions: Array.isArray(p.feedingInstructions)
      ? p.feedingInstructions.join("\n")
      : "",
    isActive: p.isActive !== false,
    isFeatured: p.isFeatured !== false,
  };
}

function payloadFromForm(form: ProductForm) {
  const payload: Record<string, unknown> = {
    name: form.name.trim(),
    tagline: form.tagline.trim(),
    description: form.description.trim(),
    price: Number(form.price),
    image: form.image.trim(),
    weight: form.weight.trim(),
    category: form.category.trim(),
    targetFish: form.targetFish.trim(),
    stock: Number(form.stock),
    ingredients: toLines(form.ingredients),
    benefits: toLines(form.benefits),
    feedingInstructions: form.feedingInstructions
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean),
    isActive: form.isActive,
    isFeatured: form.isFeatured,
  };
  if (form.slug.trim()) payload.slug = form.slug.trim();
  if (Number(form.originalPrice) > 0) payload.originalPrice = Number(form.originalPrice);
  return payload;
}

function Field({
  label,
  children,
  className = "",
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={`block text-xs ${className}`}>
      <span className="block text-slate-300 font-semibold mb-1">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 focus:outline-none focus:border-aqua-neon";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<ProductForm>(EMPTY_FORM);

  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState<ProductForm>(EMPTY_FORM);

  const flashSuccess = (text: string) => {
    setError("");
    setMsg(text);
    setTimeout(() => setMsg(""), 3500);
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch("/api/products?all=1", { cache: "no-store" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to load products.");
      setProducts(data.products || []);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const startEdit = (p: any) => {
    setEditingId(String(p._id));
    setEditForm(formFromProduct(p));
    setError("");
  };

  const cancelEdit = () => {
    if (saving) return;
    setEditingId(null);
    setError("");
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadFromForm(editForm)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update product.");
        return;
      }
      setProducts((prev) =>
        prev.map((p) => (String(p._id) === String(id) ? data.product : p))
      );
      setEditingId(null);
      flashSuccess("Product updated successfully.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (p: any) => {
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(String(p._id))}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: p.isActive === false }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to update product visibility.");
        return;
      }
      setProducts((prev) =>
        prev.map((item) => (String(item._id) === String(p._id) ? data.product : item))
      );
      flashSuccess(
        data.product?.isActive === false
          ? `"${p.name}" hidden from storefront.`
          : `"${p.name}" is now visible on the storefront.`
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payloadFromForm(newProduct)),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to create product.");
        return;
      }
      setProducts((prev) => [data.product, ...prev]);
      setShowAdd(false);
      setNewProduct(EMPTY_FORM);
      flashSuccess("Product created successfully.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Failed to delete product.");
        return;
      }
      setProducts((prev) => prev.filter((p) => String(p._id) !== String(id)));
      if (editingId === String(id)) setEditingId(null);
      flashSuccess("Product deleted.");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const renderFormFields = (
    form: ProductForm,
    setForm: React.Dispatch<React.SetStateAction<ProductForm>>,
    isEdit: boolean
  ) => (
    <div className="space-y-4 text-xs">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Field label="Product Name *">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label={isEdit ? "Slug (read-only on update)" : "Slug (auto if blank)"}>
          <input
            type="text"
            value={form.slug}
            disabled={isEdit}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
            placeholder="e.g. channa-pellet"
            className={`${inputClass} disabled:opacity-60`}
          />
        </Field>
        <Field label="Weight *">
          <input
            type="text"
            required
            value={form.weight}
            onChange={(e) => setForm({ ...form, weight: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Category *">
          <input
            type="text"
            required
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Selling Price (₹) *">
          <input
            type="number"
            required
            min={1}
            step={1}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field label="MRP / Original Price (₹, optional)">
          <input
            type="number"
            min={0}
            step={1}
            value={form.originalPrice}
            onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field label="Stock *">
          <input
            type="number"
            required
            min={0}
            step={1}
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
            className={inputClass}
          />
        </Field>
        <Field label="Image Path *">
          <input
            type="text"
            required
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Tagline">
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            placeholder="Short one-line pitch"
            className={inputClass}
          />
        </Field>
        <Field label="Target Fish">
          <input
            type="text"
            value={form.targetFish}
            onChange={(e) => setForm({ ...form, targetFish: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <Field label="Description * (min 10 characters)">
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Field label="Ingredients (comma separated)">
          <textarea
            rows={2}
            value={form.ingredients}
            onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Benefits (one per line)">
          <textarea
            rows={2}
            value={form.benefits}
            onChange={(e) => setForm({ ...form, benefits: e.target.value })}
            className={inputClass}
          />
        </Field>
        <Field label="Feeding Instructions (one per line)">
          <textarea
            rows={2}
            value={form.feedingInstructions}
            onChange={(e) => setForm({ ...form, feedingInstructions: e.target.value })}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex flex-wrap items-center gap-5">
        <label className="inline-flex items-center gap-2 text-slate-300 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
            className="w-4 h-4"
          />
          Visible on storefront (Active)
        </label>
        <label className="inline-flex items-center gap-2 text-slate-300 font-semibold cursor-pointer">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            className="w-4 h-4"
          />
          Featured
        </label>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Manage Products &amp; Pricing</h1>
          <p className="text-xs text-slate-400 mt-1">
            Add products, update prices, manage stock levels and control storefront visibility.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white text-xs font-semibold disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setShowAdd((s) => !s);
              setError("");
            }}
            className="btn-primary py-2.5 px-4 text-xs uppercase tracking-wider w-fit"
          >
            {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{showAdd ? "Cancel" : "Add Product"}</span>
          </button>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-600 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{msg}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
      {loadError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/40 text-red-500 text-xs flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{loadError}</span>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-2xl bg-aquatic-850/90 border border-aquatic-700 space-y-5"
        >
          <h2 className="text-base font-bold text-white">Add New Product</h2>
          {renderFormFields(newProduct, setNewProduct, false)}
          <button
            type="submit"
            disabled={saving}
            className="btn-gold py-2.5 px-6 text-xs uppercase tracking-wider disabled:opacity-50 inline-flex items-center gap-2"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Create Product</span>
          </button>
        </form>
      )}

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-aquatic-900/60 border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Item</th>
              <th className="p-4">Weight</th>
              <th className="p-4">Price</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Visibility</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {loading && products.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-400">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map((p) => {
                const id = String(p._id);
                const isEditing = editingId === id;
                const stock = Number(p.stock) || 0;
                const isLowStock = stock <= LOW_STOCK_THRESHOLD;
                const isActive = p.isActive !== false;
                return (
                  <React.Fragment key={id}>
                    <tr className="hover:bg-aquatic-800/40 align-top">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          { }
                          <img
                            src={getProductImageSrc(p.image)}
                            alt={p.name}
                            className={`w-10 h-10 ${getProductImageFit(p.image)} rounded bg-aquatic-950 p-1`}
                          />
                          <div>
                            <div className="font-bold text-white">{p.name}</div>
                            <div className="text-[10px] text-slate-400">{p.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-gold-400">{p.weight || "250g"}</td>
                      <td className="p-4 font-extrabold text-white text-sm">
                        {formatCurrency(p.price)}
                        {Number(p.originalPrice) > Number(p.price) && (
                          <div className="text-[10px] text-slate-500 line-through font-normal">
                            {formatCurrency(p.originalPrice)}
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            stock === 0
                              ? "text-red-500"
                              : isLowStock
                                ? "text-amber-500"
                                : "text-slate-200"
                          }`}
                        >
                          {(isLowStock || stock === 0) && <AlertTriangle className="w-3.5 h-3.5" />}
                          {stock} units
                        </span>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            isActive
                              ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/30"
                              : "bg-slate-500/10 text-slate-400 border-slate-500/30"
                          }`}
                        >
                          {isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-2">
                          {!isEditing && (
                            <button
                              type="button"
                              onClick={() => startEdit(p)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-aquatic-800 text-aqua-neon hover:bg-aquatic-700 text-xs font-semibold"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => handleToggleActive(p)}
                            title={isActive ? "Hide from storefront" : "Show on storefront"}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-aquatic-800 text-slate-300 hover:text-white text-xs font-semibold disabled:opacity-50"
                          >
                            {isActive ? (
                              <EyeOff className="w-3.5 h-3.5" />
                            ) : (
                              <Eye className="w-3.5 h-3.5" />
                            )}
                            <span>{isActive ? "Hide" : "Activate"}</span>
                          </button>
                          {!isEditing && (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleDelete(id, p.name)}
                              className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 disabled:opacity-50"
                              title="Delete Product"
                              aria-label={`Delete ${p.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                    {isEditing && (
                      <tr className="bg-aquatic-900/40">
                        <td colSpan={6} className="p-5 space-y-4 border-t border-aquatic-800">
                          {renderFormFields(editForm, setEditForm, true)}
                          <div className="flex flex-wrap items-center gap-3">
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => handleSave(id)}
                              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs disabled:opacity-50"
                            >
                              {saving ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Save className="w-3.5 h-3.5" />
                              )}
                              <span>Save Changes</span>
                            </button>
                            <button
                              type="button"
                              disabled={saving}
                              onClick={cancelEdit}
                              className="px-4 py-2 rounded-xl bg-aquatic-800 text-slate-300 hover:text-white font-bold text-xs disabled:opacity-50"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
