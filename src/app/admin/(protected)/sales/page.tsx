import { SalesBoard } from "@/components/admin/SalesBoard";
import {
  getDayClosing,
  getOrdersForDate,
  getProductsForToggle,
  getRecentClosings,
  todayBusinessDate,
} from "@/lib/sales";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function SalesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const businessDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : todayBusinessDate();

  const [orders, closing, products, recentClosings] = await Promise.all([
    getOrdersForDate(businessDate),
    getDayClosing(businessDate),
    getProductsForToggle(),
    getRecentClosings(10),
  ]);

  return (
    <SalesBoard
      businessDate={businessDate}
      orders={orders}
      closing={closing}
      products={products}
      recentClosings={recentClosings}
    />
  );
}
