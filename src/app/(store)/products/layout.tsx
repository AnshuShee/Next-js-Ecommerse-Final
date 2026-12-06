import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { CollapsiblePanel } from "@/components/store/CollapsiblePanel";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let options: Awaited<ReturnType<typeof getFilterOptions>> = {
    categories: [],
    brands: [],
  };

  try {
    options = await getFilterOptions();
  } catch {
    // Fallback if DB is unavailable during build
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <CollapsiblePanel title="Browse & Filter" defaultOpen>
            <Suspense
              fallback={
                <div className="h-64 animate-pulse rounded-lg bg-gray-100" />
              }
            >
              <ProductFiltersSidebar options={options} />
            </Suspense>
          </CollapsiblePanel>
        </aside>
        <div className="lg:col-span-9">{children}</div>
      </div>
    </div>
  );
}
