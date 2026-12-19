import { accountOrders, loadHistory } from "@/lib/store.functions";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { paymentLabel } from "@/lib/checkout";
import { formatPrice } from "@/lib/catalog";

export const Route = createFileRoute("/account")({
  head: () => ({
    meta: [
      { title: "My Account — Rita Yazbeck Jewellery" },
      { name: "description", content: "Your Rita Yazbeck account, orders and saved pieces." },
      { property: "og:title", content: "My Account — Rita Yazbeck Jewellery" },
      {
        property: "og:description",
        content: "Your Rita Yazbeck account, orders and saved pieces.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Account,
});

function Account() {
  const { user, ready, isAdmin } = useAuth();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const orders = useInfiniteQuery({
    queryKey: ["my-orders", user?.id],
    enabled: !!user,
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      if (!pageParam) await loadHistory("personal");
      return accountOrders({ data: pageParam });
    },
    getNextPageParam: (page, _, offset) => (page.length === 50 ? offset + 50 : undefined),
  });
  const history = orders.data?.pages.flat() ?? [];
  if (!ready) return <div className="py-24 text-center text-muted-foreground">Loading…</div>;
  if (!user)
    return (
      <div className="py-24 text-center">
        <p className="text-muted-foreground">Please sign in to view your account.</p>
        <Link to="/auth" className="inline-block mt-6 border-b border-foreground eyebrow pb-1">
          Sign in
        </Link>
      </div>
    );
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <p className="eyebrow text-beige-dark">My Account</p>
      <h1 className="text-5xl mt-3">Welcome</h1>
      <p className="text-muted-foreground mt-2">{user.email}</p>
      <div className="flex gap-6 mt-6 eyebrow">
        <Link to="/wishlist" className="border-b border-foreground pb-1">
          Wishlist
        </Link>
        {isAdmin && (
          <Link to="/admin" className="border-b border-foreground pb-1">
            Admin dashboard
          </Link>
        )}
        <button onClick={signOut} className="border-b border-foreground pb-1">
          Sign out
        </button>
      </div>
      <h2 className="text-3xl mt-14 mb-4">My orders</h2>
      {orders.isPending ? (
        <p>Loading…</p>
      ) : orders.isError ? (
        <button onClick={() => orders.refetch()}>Could not load orders. Retry</button>
      ) : history.length ? (
        history.map((o) => (
          <div
            key={o.id}
            className="flex flex-wrap gap-3 justify-between border-b border-border py-4 text-sm"
          >
            <span>{o.id}</span>
            <span>{new Date(o.created_at).toLocaleDateString()}</span>
            <span>{paymentLabel(o.payment)}</span>
            <span className="capitalize">{o.status}</span>
            <span>{formatPrice(Number(o.total))}</span>
          </div>
        ))
      ) : (
        <p className="text-muted-foreground">No orders yet.</p>
      )}
      {orders.hasNextPage && (
        <button
          className="text-link mt-6"
          disabled={orders.isFetchingNextPage}
          onClick={() => orders.fetchNextPage()}
        >
          Load more orders
        </button>
      )}
    </div>
  );
}
