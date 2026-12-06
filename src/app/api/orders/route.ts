import { NextResponse } from "next/server";
import { getApiAuthUser } from "@/lib/auth-helpers";
import { getAdminOrders, getUserOrders } from "@/lib/services/order.service";

export async function GET(req: Request) {
  const user = await getApiAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    if (user.role === "ADMIN") {
      const result = await getAdminOrders({
        status: searchParams.get("status") ?? undefined,
        search: searchParams.get("search") ?? undefined,
        page: searchParams.get("page") ? Number(searchParams.get("page")) : 1,
        limit: searchParams.get("limit") ? Number(searchParams.get("limit")) : 15,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await getUserOrders(
      user.id,
      searchParams.get("filter") ?? undefined
    );
    return NextResponse.json({ orders }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
