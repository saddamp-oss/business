"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { createOrder } from "../actions";

interface Product {
  id: string;
  name: string;
  price: number;
}

interface Customer {
  id: string;
  name: string;
  email: string;
}

interface OrderItem {
  productId: string;
  quantity: number;
}

interface CreateOrderFormProps {
  customers: Customer[];
  products: Product[];
}

export default function CreateOrderForm({ customers, products }: CreateOrderFormProps) {
  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<OrderItem[]>([{ productId: "", quantity: 1 }]);

  const productMap = useMemo(() => {
    return new Map(products.map(p => [p.id, p]));
  }, [products]);

  const total = useMemo(() => {
    return items.reduce((sum, item) => {
      const product = productMap.get(item.productId);
      if (!product || item.quantity <= 0) return sum;
      return sum + product.price * item.quantity;
    }, 0);
  }, [items, productMap]);

  function addItem() {
    setItems(prev => [...prev, { productId: "", quantity: 1 }]);
  }

  function removeItem(index: number) {
    setItems(prev => prev.filter((_, i) => i !== index));
  }

  function updateItem(index: number, updates: Partial<OrderItem>) {
    setItems(prev => prev.map((item, i) => i === index ? { ...item, ...updates } : item));
  }

  const validItems = items.filter(item => item.productId && item.quantity > 0);

  return (
    <form action={createOrder} style={{ marginTop: 16 }}>
      <input type="hidden" name="customerId" value={customerId} />
      <input type="hidden" name="items" value={JSON.stringify(validItems)} />

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", marginBottom: 4 }}>Customer</label>
        <select
          name="customerIdSelect"
          required
          value={customerId}
          onChange={e => setCustomerId(e.target.value)}
          style={{ width: "100%", padding: 8, boxSizing: "border-box" }}
        >
          <option value="">Select a customer</option>
          {customers.map(customer => (
            <option key={customer.id} value={customer.id}>
              {customer.name} ({customer.email})
            </option>
          ))}
        </select>
      </div>

      <h3 style={{ marginBottom: 8 }}>Products</h3>
      {items.map((item, index) => (
        <div key={index} style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center" }}>
          <select
            required
            value={item.productId}
            onChange={e => updateItem(index, { productId: e.target.value })}
            style={{ flex: 2, padding: 8 }}
          >
            <option value="">Select a product</option>
            {products.map(product => (
              <option key={product.id} value={product.id}>
                {product.name} (${product.price.toFixed(2)})
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            required
            value={item.quantity}
            onChange={e => updateItem(index, { quantity: parseInt(e.target.value, 10) || 0 })}
            style={{ flex: 1, padding: 8 }}
          />
          <button
            type="button"
            onClick={() => removeItem(index)}
            style={{ padding: "8px 12px", color: "red", background: "none", border: "1px solid #ddd", cursor: "pointer" }}
          >
            Remove
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={addItem}
        style={{ padding: "8px 16px", marginBottom: 16, cursor: "pointer" }}
      >
        Add Product
      </button>

      <div style={{ marginBottom: 16, fontSize: 18, fontWeight: "bold" }}>
        Total: ${total.toFixed(2)}
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit" disabled={validItems.length === 0 || !customerId} style={{ padding: "8px 16px", cursor: "pointer" }}>
          Create Order
        </button>
        <Link href="/admin/orders" style={{ padding: "8px 16px", textDecoration: "none", color: "#333" }}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
