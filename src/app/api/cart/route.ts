import { NextResponse } from "next/server";
import { getApiAuthUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/api-helpers";
import { getUserCart, syncUserCart } from "@/lib/services/cart.service";
import { cartSyncSchema } from "@/lib/validations/cart";

export async function GET() {
  const user = await getApiAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const items = await getUserCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const user = await getApiAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await parseJsonBody(req);
  if (!body.ok) return body.response;

  const parsed = cartSyncSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const items = await syncUserCart(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );
    return NextResponse.json({ items }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cart" },
      { status: 500 }
    );
  }
}
