/** Product page: pass id from URL to ProductDetail. */
import ProductDetail from '@/components/ProductDetail';

export default async function ProductPage({ params }) {
  const { id } = await params;
  return <ProductDetail productId={id} />;
}
