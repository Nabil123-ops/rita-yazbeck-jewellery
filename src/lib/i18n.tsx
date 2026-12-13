import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const languages = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
] as const;
export type Lang = (typeof languages)[number]["code"];

const dict = {
  en: { search: "Search", searchPlaceholder: "Search rings, necklaces, gold…", account: "Account", wishlist: "Wishlist", bag: "Bag", discover: "Discover", collections: "The Collections", newArrivals: "New Arrivals", viewAll: "View all", addToBag: "Add to bag", saveWishlist: "Save to wishlist", saved: "Saved", ourStory: "Our Story", contact: "Contact", allJewellery: "All Jewellery", menu: "Menu", cod: "Cash on Delivery", signIn: "Sign in", signOut: "Sign out", admin: "Admin" },
  fr: { search: "Rechercher", searchPlaceholder: "Bagues, colliers, or…", account: "Compte", wishlist: "Favoris", bag: "Panier", discover: "Découvrir", collections: "Les Collections", newArrivals: "Nouveautés", viewAll: "Tout voir", addToBag: "Ajouter au panier", saveWishlist: "Ajouter aux favoris", saved: "Enregistré", ourStory: "Notre Histoire", contact: "Contact", allJewellery: "Toute la Joaillerie", menu: "Menu", cod: "Paiement à la livraison", signIn: "Connexion", signOut: "Déconnexion", admin: "Admin" },
  ar: { search: "بحث", searchPlaceholder: "ابحث عن خواتم، قلائد، ذهب…", account: "حسابي", wishlist: "المفضلة", bag: "الحقيبة", discover: "اكتشفي", collections: "المجموعات", newArrivals: "وصل حديثاً", viewAll: "عرض الكل", addToBag: "أضف إلى الحقيبة", saveWishlist: "أضف إلى المفضلة", saved: "محفوظ", ourStory: "قصتنا", contact: "تواصل معنا", allJewellery: "كل المجوهرات", menu: "القائمة", cod: "الدفع عند الاستلام", signIn: "تسجيل الدخول", signOut: "تسجيل الخروج", admin: "الإدارة" },
} satisfies Record<Lang, Record<string, string>>;
export type Key = keyof (typeof dict)["en"];

const catLabels: Record<Lang, Record<string, string>> = {
  en: {},
  fr: { women: "Femme", men: "Homme", kids: "Bébés & Enfants", bridal: "Fiançailles & Mariage", collections: "Collections" },
  ar: { women: "نساء", men: "رجال", kids: "أطفال ورضّع", bridal: "خطوبة وزفاف", collections: "المجموعات" },
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: (k: Key) => string; cat: (id: string, fallback: string) => string };
const I18n = createContext<Ctx>({ lang: "en", setLang: () => {}, t: (k) => dict.en[k], cat: (_i, f) => f });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => { const s = localStorage.getItem("ry-lang"); if (s === "fr" || s === "ar") setLangState(s); }, []);
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  const setLang = (l: Lang) => { setLangState(l); localStorage.setItem("ry-lang", l); };
  return <I18n.Provider value={{ lang, setLang, t: (k) => dict[lang][k], cat: (id, f) => catLabels[lang][id] ?? f }}>{children}</I18n.Provider>;
}
export const useI18n = () => useContext(I18n);
