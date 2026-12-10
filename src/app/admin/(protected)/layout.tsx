import { AdminNav } from "@/components/admin/AdminNav";

export default function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <AdminNav />
      <main className="mx-auto max-w-5xl px-4 py-6 md:py-8">{children}</main>
    </>
  );
}
