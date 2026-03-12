'use client';

/**
 * Checkout: shipping form + order summary. On submit we call api.orders.create and redirect to order success page.
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

const initialForm = {
  shipping_name: '',
  shipping_phone: '',
  shipping_address: '',
  shipping_city: '',
  shipping_state: '',
  shipping_pincode: '',
};

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    api.cart.list().then(setCartItems).catch(() => setCartItems([])).finally(() => setLoading(false));
  }, []);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal >= 500 ? 0 : 40;
  const total = subtotal + delivery;

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.shipping_name?.trim() || !form.shipping_phone?.trim() || !form.shipping_address?.trim() || !form.shipping_pincode?.trim()) {
      alert('Please fill Name, Phone, Address and Pincode.');
      return;
    }
    setPlacing(true);
    try {
      const order = await api.orders.create(form);
      router.push(`/order/${order.order_id}?order_number=${encodeURIComponent(order.order_number)}`);
    } catch (err) {
      alert(err.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3" />
          <div className="h-64 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600">Your cart is empty. Add items to checkout.</p>
        <Link href="/" className="text-[#2874f0] mt-4 inline-block">Continue shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-6">Checkout</h1>
      <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-8">
        <div className="bg-white rounded-lg border shadow-sm p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Shipping Address</h2>
          <div className="space-y-4">
            <input
              type="text"
              name="shipping_name"
              value={form.shipping_name}
              onChange={handleChange}
              placeholder="Full Name *"
              className="w-full border rounded px-3 py-2"
              required
            />
            <input
              type="tel"
              name="shipping_phone"
              value={form.shipping_phone}
              onChange={handleChange}
              placeholder="Phone *"
              className="w-full border rounded px-3 py-2"
              required
            />
            <textarea
              name="shipping_address"
              value={form.shipping_address}
              onChange={handleChange}
              placeholder="Address (House, Street, Area) *"
              rows={3}
              className="w-full border rounded px-3 py-2"
              required
            />
            <div className="grid grid-cols-2 gap-4">
              <input
                type="text"
                name="shipping_city"
                value={form.shipping_city}
                onChange={handleChange}
                placeholder="City"
                className="w-full border rounded px-3 py-2"
              />
              <input
                type="text"
                name="shipping_state"
                value={form.shipping_state}
                onChange={handleChange}
                placeholder="State"
                className="w-full border rounded px-3 py-2"
              />
            </div>
            <input
              type="text"
              name="shipping_pincode"
              value={form.shipping_pincode}
              onChange={handleChange}
              placeholder="Pincode *"
              className="w-full border rounded px-3 py-2"
              required
            />
          </div>
        </div>
        <div>
          <div className="bg-white rounded-lg border shadow-sm p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <ul className="space-y-2 text-sm mb-4 max-h-48 overflow-y-auto">
              {cartItems.map((i) => (
                <li key={i.id} className="flex justify-between">
                  <span className="line-clamp-1">{i.name} × {i.quantity}</span>
                  <span>₹{(i.price * i.quantity).toLocaleString('en-IN')}</span>
                </li>
              ))}
            </ul>
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{delivery === 0 ? 'FREE' : `₹${delivery}`}</span>
              </div>
            </div>
            <div className="flex justify-between font-semibold text-gray-900 mt-4 pt-4 border-t">
              <span>Total</span>
              <span>₹{total.toLocaleString('en-IN')}</span>
            </div>
            <button
              type="submit"
              disabled={placing}
              className="w-full mt-6 bg-[#fb641b] text-white font-semibold py-3 rounded hover:bg-[#e55a14] disabled:opacity-70"
            >
              {placing ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
