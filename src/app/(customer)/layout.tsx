import { CustomerSidebar } from "@/components/layouts/customer-sidebar";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <CustomerSidebar />
      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
