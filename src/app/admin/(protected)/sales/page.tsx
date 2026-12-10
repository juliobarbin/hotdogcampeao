import { SalesBoard } from "@/components/admin/SalesBoard";
import {
  getDayClosing,
  getOrdersForDate,
  getProductsForToggle,
  getRecentClosings,
  getTodayPendingSiteCount,
  todayBusinessDate,
} from "@/lib/sales";

export const dynamic = "force-dynamic";

type PageProps = {
  searchParams: Promise<{ date?: string }>;
};

export default async function SalesPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const today = todayBusinessDate();
  const businessDate =
    params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : today;

  const [orders, closing, products, recentClosings, todayPendingSite] =
    await Promise.all([
      getOrdersForDate(businessDate),
      getDayClosing(businessDate),
      getProductsForToggle(),
      getRecentClosings(10),
      getTodayPendingSiteCount(),
    ]);

  return (
    <SalesBoard
      businessDate={businessDate}
      todayBusinessDate={today}
      todayPendingSite={todayPendingSite}
      orders={orders}
      closing={closing}
      products={products}
      recentClosings={recentClosings}
    />
  );
}
