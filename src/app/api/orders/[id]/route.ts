import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getApiAuthUser } from "@/lib/auth-helpers";
import { parseJsonBody } from "@/lib/api-helpers";
import { getOrderById, updateOrderStatus } from "@/lib/services/order.service";
import { orderStatusUpdateSchema } from "@/lib/validations/order";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getApiAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const order = await getOrderById(id, user.id, user.role);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json(order, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getApiAuthUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await parseJsonBody(req);
  if (!body.ok) return body.response;

  const parsed = orderStatusUpdateSchema.safeParse(body.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", fieldErrors: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const result = await updateOrderStatus({
      orderId: id,
      nextStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      note: parsed.data.note,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.message },
        { status: result.status }
      );
    }

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    return NextResponse.json(result.order, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}
