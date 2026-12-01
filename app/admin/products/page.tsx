"use client";

import React, { useState, useEffect } from "react";
import { Edit2, Plus, Save, Trash2, CheckCircle2 } from "lucide-react";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formPrice, setFormPrice] = useState<number>(299);
  const [formStock, setFormStock] = useState<number>(100);
  const [formName, setFormName] = useState<string>("");
  const [msg, setMsg] = useState<string>("");

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products");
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
      }
    } catch {
      alert("Failed to update product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-white">Manage Products &amp; Pricing</h1>
          <p className="text-xs text-slate-400 mt-1">
            Update prices, stock levels, and packaging specifications directly.
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{msg}</span>
        </div>
      )}

      <div className="rounded-2xl bg-aquatic-850/80 border border-aquatic-700/80 overflow-hidden">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-[#050e1a] border-b border-aquatic-800 text-slate-400 font-semibold uppercase text-[10px]">
            <tr>
              <th className="p-4">Item</th>
              <th className="p-4">Weight</th>
              <th className="p-4">Price (₹)</th>
              <th className="p-4">Stock</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-aquatic-800">
            {products.map((p) => {
              const isEditing = editingId === p._id;
              return (
                <tr key={p._id} className="hover:bg-aquatic-800/40">
                  <td className="p-4 flex items-center gap-3">
                    <img src={p.image} alt={p.name} className="w-10 h-10 object-contain rounded bg-aquatic-950 p-1" />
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
                    <span className="font-bold text-gold-400">{p.weight}</span>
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
                      <span className="font-semibold">{p.stock} units</span>
                    )}
                  </td>
                  <td className="p-4">
                    {isEditing ? (
                      <button
                        onClick={() => handleSave(p._id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 text-black font-bold text-xs"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => startEdit(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-aquatic-800 text-aqua-neon hover:bg-aquatic-700 text-xs font-semibold"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit Price</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
