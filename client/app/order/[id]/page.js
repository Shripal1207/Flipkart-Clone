'use client';
/** Order detail route: order id from URL; showSuccessBanner if ?order_number=... (after checkout). */
import { useParams, useSearchParams } from 'next/navigation';
import OrderDetail from '@/components/OrderDetail';

export default function OrderPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const orderId = params?.id;
  const orderNumber = searchParams?.get('order_number');
  const showSuccessBanner = Boolean(orderNumber);

  return <OrderDetail orderId={orderId} showSuccessBanner={showSuccessBanner} />;
}
