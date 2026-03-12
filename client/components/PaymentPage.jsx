'use client';

/**
 * Payment: after checkout (shipping). Shows address summary, order total, payment method (Card/UPI/COD).
 * On Pay we call api.orders.create with saved shipping and redirect to order success.
 */
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

const SHIPPING_KEY = 'checkout_shipping';

export default function PaymentPage() {
  const router = useRouter();
  const [shipping, setShipping] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [upiId, setUpiId] = useState('');

  useEffect(() => {
    const raw = typeof window !== 'undefined' ? sessionStorage.getItem(SHIPPING_KEY) : null;
    if (raw) {
      try {
        setShipping(JSON.parse(raw));
      } catch (_) {
        setShipping(null);
      }
    }
    api.cart.list().then(setCartItems).catch(() => setCartItems([])).finally(() => setLoading(false));
  }, []);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = subtotal >= 500 ? 0 : 40;
  const total = subtotal + delivery;

  const handlePay = async (e) => {
    e.preventDefault();
    if (!shipping) {
      router.push('/checkout');
      return;
    }
    if (paymentMethod === 'card' && (!cardNumber.trim() || !cardExpiry.trim() || !cardCvv.trim())) {
      alert('Please enter card details (demo: any values accepted).');
      return;
    }
    if (paymentMethod === 'upi' && !upiId.trim()) {
      alert('Please enter UPI ID.');
      return;
    }
    setPaying(true);
    try {
      const order = await api.orders.create(shipping);
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem(SHIPPING_KEY);
      }
      router.push(`/order/${order.order_id}?order_number=${encodeURIComponent(order.order_number)}`);
    } catch (err) {
      alert(err.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-10 bg-gray-200 rounded w-1/3" />
          <div className="h-48 bg-gray-200 rounded" />
        </div>
      </div>
    );
  }

  if (!shipping) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">No shipping details found. Please complete checkout first.</p>
        <Link href="/checkout" className="text-[#2874f0] font-semibold hover:underline">Go to Checkout</Link>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-gray-600 mb-4">Your cart is empty.</p>
        <Link href="/" className="text-[#2874f0] font-semibold hover:underline">Continue shopping</Link>
      </div>
    );
  }

  const addressLine = [shipping.shipping_address, shipping.shipping_city, shipping.shipping_state, shipping.shipping_pincode].filter(Boolean).join(', ');

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-semibold text-gray-900 mb-2">Payment</h1>
      <p className="text-gray-500 text-sm mb-6">Choose a payment method and complete your order.</p>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-white rounded-lg border shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-2">Delivery address</h2>
            <p className="text-gray-800 font-medium">{shipping.shipping_name}</p>
            <p className="text-gray-600 text-sm">{addressLine}</p>
            {shipping.shipping_phone && <p className="text-gray-600 text-sm mt-1">Phone: {shipping.shipping_phone}</p>}
            <Link href="/checkout" className="text-[#2874f0] text-sm mt-2 inline-block hover:underline">Change address</Link>
          </div>

          <div className="bg-white rounded-lg border shadow-sm p-5">
            <h2 className="font-semibold text-gray-900 mb-4">Payment method</h2>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="method" checked={paymentMethod === 'card'} onChange={() => setPaymentMethod('card')} className="text-[#2874f0]" />
                <span>Credit / Debit Card</span>
              </label>
              {paymentMethod === 'card' && (
                <div className="ml-6 mt-3 space-y-3 border-l-2 border-gray-100 pl-4">
                  <input type="text" placeholder="Card number" value={cardNumber} onChange={(e) => setCardNumber(e.target.value)} className="w-full border rounded px-3 py-2" maxLength={19} />
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="MM/YY" value={cardExpiry} onChange={(e) => setCardExpiry(e.target.value)} className="border rounded px-3 py-2" maxLength={5} />
                    <input type="text" placeholder="CVV" value={cardCvv} onChange={(e) => setCardCvv(e.target.value)} className="border rounded px-3 py-2" maxLength={4} />
                  </div>
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="method" checked={paymentMethod === 'upi'} onChange={() => setPaymentMethod('upi')} className="text-[#2874f0]" />
                <span>UPI</span>
              </label>
              {paymentMethod === 'upi' && (
                <div className="ml-6 mt-3">
                  <input type="text" placeholder="UPI ID (e.g. name@paytm)" value={upiId} onChange={(e) => setUpiId(e.target.value)} className="w-full border rounded px-3 py-2" />
                </div>
              )}

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="radio" name="method" checked={paymentMethod === 'cod'} onChange={() => setPaymentMethod('cod')} className="text-[#2874f0]" />
                <span>Cash on Delivery (COD)</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <div className="bg-white rounded-lg border shadow-sm p-6 sticky top-24">
            <h2 className="font-semibold text-gray-900 mb-4">Order Summary</h2>
            <ul className="space-y-2 text-sm mb-4 max-h-40 overflow-y-auto">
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
              type="button"
              onClick={handlePay}
              disabled={paying}
              className="w-full mt-6 bg-[#fb641b] text-white font-semibold py-3 rounded hover:bg-[#e55a14] disabled:opacity-70"
            >
              {paying ? 'Processing...' : `Pay ₹${total.toLocaleString('en-IN')}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
