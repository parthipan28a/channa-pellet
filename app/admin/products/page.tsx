"use client";

import React, { useState, useEffect } from "react";
import { Edit2, Plus, Save, Trash2, CheckCircle2, AlertTriangle, X } from "lucide-react";
import { getProductImageFit, getProductImageSrc } from "@/lib/product-images";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formPrice, setFormPrice] = useState<number>(299);
  const [formStock, setFormStock] = useState<number>(100);
  const [formName, setFormName] = useState<string>("");
  const [msg, setMsg] = useState<string>("");
  const [showAdd, setShowAdd] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    slug: "",
    price: 299,
    weight: "100g",
    category: "Fish Food",
    stock: 50,
    image: "/images/channa-pellet-100g.svg",
    description: "Premium nutrition formulated for Channa fish.",
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data = await res.json();
      setProducts(data.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const startEdit = (p: any) => {
    setEditingId(p._id);
    setFormPrice(p.price);
    setFormStock(p.stock);
    setFormName(p.name);
  };

  const handleSave = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: Number(formPrice),
          stock: Number(formStock),
          name: formName,
        }),
      });
      if (res.ok) {
        setMsg("Product updated successfully!");
        setEditingId(null);
        loadProducts();
        setTimeout(() => setMsg(""), 3000);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to update product");
      }
    } catch {
      alert("Failed to update product");
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const slug =
        newProduct.slug.trim() ||
        newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newProduct, slug, isActive: true }),
      });
      if (res.ok) {
        setMsg("Product created successfully!");
        setShowAdd(false);
        setNewProduct({
          name: "",
          slug: "",
          price: 299,
          weight: "100g",
          category: "Fish Food",
          stock: 50,
          image: "/images/channa-pellet-100g.svg",
          description: "Premium nutrition formulated for Channa fish.",
        });
        loadProducts();
        setTimeout(() => setMsg(""), 3000);
      } else {
        const err = await res.json();
        alert(err.error || "Failed to create product");
      }
    } catch {
      alert("Failed to create product");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"?`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setMsg("Product deleted.");
        loadProducts();
        setTimeout(() => setMsg(""), 3000);
      }
    } catch {
      alert("Failed to delete product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Manage Products &amp; Pricing</h1>
          <p className="text-xs text-slate-400 mt-1">
            Add products, update prices, manage stock levels, and remove items.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((s) => !s)}
          className="btn-primary py-2.5 px-4 text-xs uppercase tracking-wider w-fit"
        >
          {showAdd ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAdd ? "Cancel" : "Add Product"}</span>
        </button>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="p-6 rounded-2xl bg-aquatic-850/90 border border-aquatic-700 space-y-4 text-xs"
        >
          <h2 className="text-base font-bold text-white">Add New Product</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Product Name"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
            <input
              type="text"
              placeholder="Slug (auto if blank)"
              value={newProduct.slug}
              onChange={(e) => setNewProduct({ ...newProduct, slug: e.target.value })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
            <input
              type="text"
              required
              placeholder="Weight (e.g. 100g)"
              value={newProduct.weight}
              onChange={(e) => setNewProduct({ ...newProduct, weight: e.target.value })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
            <input
              type="number"
              required
              min={1}
              placeholder="Price (₹)"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: Number(e.target.value) })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
            <input
              type="number"
              required
              min={0}
              placeholder="Stock"
              value={newProduct.stock}
              onChange={(e) => setNewProduct({ ...newProduct, stock: Number(e.target.value) })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
            <input
              type="text"
              required
              placeholder="Image Path"
              value={newProduct.image}
              onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
              className="bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Product description"
            value={newProduct.description}
            onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            className="w-full bg-aquatic-950 border border-aquatic-700 rounded-xl px-3 py-2 text-white"
          />
          <button type="submit" className="btn-gold py-2.5 px-6 text-xs uppercase tracking-wider">
            Create Product
          </button>
        </form>
      )}

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#F5F0E4] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Item</th>
              <th className="p-4">Weight</th>
              <th className="p-4">Price (₹)</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-slate-400">Loading products...</td>
              </tr>
            ) : (
              products.map((p) => {
                const isEditing = editingId === p._id;
                const isLowStock = (p.stock ?? 0) <= 15;
                return (
                  <tr key={p._id} className="hover:bg-aquatic-800/40">
                    <td className="p-4 flex items-center gap-3">
                      <img src={getProductImageSrc(p.image)} alt={p.name} className={`w-10 h-10 ${getProductImageFit(p.image)} rounded bg-aquatic-950 p-1`} />
                      <div>
                        {isEditing ? (
                          <input
                            type="text"
                            value={formName}
                            onChange={(e) => setFormName(e.target.value)}
                            className="bg-aquatic-950 border border-aquatic-700 rounded px-2 py-1 text-white"
                          />
                        ) : (
                          <div className="font-bold text-white">{p.name}</div>
                        )}
                        <div className="text-[10px] text-slate-400">{p.slug}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-bold text-gold-400">
                        {p.slug === "channa-pellet" ? "250g" : p.weight}
                      </span>
                    </td>
                    <td className="p-4">
                      {isEditing ? (
                        <input
                          type="number"
                          value={formPrice}
                          onChange={(e) => setFormPrice(Number(e.target.value))}
                          className="w-20 bg-aquatic-950 border border-aquatic-700 rounded px-2 py-1 text-white font-bold"
                        />
                      ) : (
                        <span className="font-extrabold text-white text-sm">₹{p.price}</span>
                      )}
                    </td>
                    <td className="p-4">
                      {isEditing ? (
                        <input
                          type="number"
                          value={formStock}
                          onChange={(e) => setFormStock(Number(e.target.value))}
                          className="w-20 bg-aquatic-950 border border-aquatic-700 rounded px-2 py-1 text-white"
                        />
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            isLowStock ? "text-amber-400" : "text-slate-200"
                          }`}
                        >
                          {isLowStock && <AlertTriangle className="w-3.5 h-3.5" />}
                          {p.stock} units
                        </span>
                      )}
                    </td>
                    <td className="p-4 flex items-center gap-2">
                      {isEditing ? (
                        <button
                          onClick={() => handleSave(p._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-xs"
                        >
                          <Save className="w-3.5 h-3.5" />
                          <span>Save</span>
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => startEdit(p)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-aquatic-800 text-aqua-neon hover:bg-aquatic-700 text-xs font-semibold"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(p._id, p.name)}
                            className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
