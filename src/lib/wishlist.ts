import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./auth";

export function useWishlist() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["wishlist", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("wishlists").select("product_slug");
      if (error) throw error;
      return data.map((d) => d.product_slug);
    },
  });
  const slugs = user ? (q.data ?? []) : [];
  const toggle = useMutation({
    mutationFn: async (slug: string) => {
      if (!user) throw new Error("Please sign in to save to your wishlist.");
      if (slugs.includes(slug)) await supabase.from("wishlists").delete().eq("product_slug", slug).eq("user_id", user.id);
      else await supabase.from("wishlists").insert({ user_id: user.id, product_slug: slug });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
    onError: (e) => toast.error(e.message),
  });
  return { slugs, toggle: (slug: string) => toggle.mutate(slug), signedIn: !!user };
}
