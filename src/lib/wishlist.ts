import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { wishlistItems, saveWishlist, loadHistory } from "./store.functions";
import { useAuth } from "./auth";

export function useWishlist() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const q = useQuery({
    queryKey: ["wishlist", user?.id],
    enabled: !!user,
    queryFn: async () => {
      await loadHistory("wishlists");
      return wishlistItems();
    },
  });
  const slugs = user ? (q.data ?? []) : [];
  const toggle = useMutation({
    mutationFn: async (slug: string) => {
      if (!user) throw new Error("Please sign in to save to your wishlist.");
      if (!q.isSuccess) await loadHistory("wishlists");
      await saveWishlist({ data: { slug, save: !slugs.includes(slug) } });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
    onError: (e) => toast.error(e.message),
  });
  return { slugs, toggle: (slug: string) => toggle.mutate(slug), signedIn: !!user };
}
