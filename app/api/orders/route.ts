import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabaseServer";
import { getUserFromRequest } from "@/lib/apiAuth";

export async function GET(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = user.email ? adminEmails.includes(user.email.toLowerCase()) : false;

  const supabase = isAdmin ? createSupabaseServiceClient() : createSupabaseServerClient();
  let query = supabase
    .from("orders")
    .select("id,user_id,order_data,total_price,status,created_at")
    .order("created_at", { ascending: false });

  if (!isAdmin) query = query.eq("user_id", user.id);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const revenue = (data ?? []).reduce((sum, row) => sum + (row.total_price ?? 0), 0);
  return NextResponse.json({ orders: data ?? [], revenue, isAdmin });
}

export async function POST(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json()) as { order_data?: unknown; total_price?: number; status?: string };

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      order_data: body.order_data ?? {},
      total_price: body.total_price ?? 0,
      status: body.status ?? "confirmed",
    })
    .select("id,user_id,order_data,total_price,status,created_at")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const incomingOrder = body.order_data as
    | { items?: Array<{ bouquet?: { items?: unknown; wrap?: unknown; ribbon?: unknown; totalPrice?: number } }> }
    | undefined;
  const bouquetRows =
    incomingOrder?.items?.map((item) => ({
      user_id: user.id,
      items: item.bouquet?.items ?? [],
      wrap: item.bouquet?.wrap ?? null,
      ribbon: item.bouquet?.ribbon ?? null,
      total_price: item.bouquet?.totalPrice ?? 0,
    })) ?? [];
  if (bouquetRows.length > 0) {
    await supabase.from("bouquets").insert(bouquetRows);
  }

  return NextResponse.json({ order: data });
}

export async function DELETE(req: NextRequest) {
  const user = await getUserFromRequest(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = user.email ? adminEmails.includes(user.email.toLowerCase()) : false;
  if (!isAdmin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const supabase = createSupabaseServiceClient();
  const { error } = await supabase.from("orders").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

