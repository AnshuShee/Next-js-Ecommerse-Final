import { requireUser } from "@/lib/auth-helpers";
import { AccountSidebarNav } from "@/components/store/AccountSidebarNav";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser("/orders");

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <aside className="md:col-span-3">
            <AccountSidebarNav />
          </aside>
          <main className="md:col-span-9">{children}</main>
        </div>
      </div>
      <Footer />
    </div>
  );
}
