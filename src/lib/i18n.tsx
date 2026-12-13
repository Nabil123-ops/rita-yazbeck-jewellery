import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export const languages = [
  { code: "en", label: "English" },
  { code: "fr", label: "Français" },
  { code: "ar", label: "العربية" },
] as const;
export type Lang = (typeof languages)[number]["code"];

const dict = {
  en: {
    rings: "Rings",
    necklaces: "Necklaces",
    earrings: "Earrings",
    bracelets: "Bracelets",
    shopBy: "Shop by Category",
    edit: "The new collection",
    gold: "Gold that tells",
    story: "your story",
    explore: "Explore collection",
    promise: "A promise",
    forever: "in gold",
    bridal: "Bridal",
    bridalLink: "Explore bridal",
    bridalText:
      "From the first question to the exchange of vows, find a solitaire or a pair of bands to mark the moment.",
    day: "A little light",
    everyday: "every day",
    chat: "Chat on WhatsApp",
    inquire: "Ask about this piece",
    greeting: "Hello Rita Yazbeck Jewellery, I’d like to know more about",
    concierge: "Personal concierge",
    help: "We can help you choose a gift, find your size or personalise a piece with an engraving.",
    hours: "Monday – Saturday",
    contactUs: "Contact us",
    payment: "Pay in cash when your jewellery arrives.",
    goldLabel: "Hallmarked gold",
    gift: "Signature packaging",
    giftText: "Presented in a Rita Yazbeck jewellery box.",
    sort: "Sort by",
    low: "Price, low to high",
    high: "Price, high to low",
    pieces: "Pieces",
    empty: "No matching pieces",
    reset: "Clear filters",
    next: "Next collection",
    previous: "Previous collection",
    close: "Close",
    more: "You may also like",
    zoom: "View full image",
    newPiece: "New",
    options: "All styles",
    added: "Added to bag",
    search: "Search",
    searchPlaceholder: "Search rings, necklaces, gold…",
    account: "Account",
    wishlist: "Wishlist",
    bag: "Bag",
    discover: "Discover",
    collections: "The Collections",
    newArrivals: "New Arrivals",
    viewAll: "View all",
    addToBag: "Add to bag",
    saveWishlist: "Save to wishlist",
    saved: "Saved",
    ourStory: "Our Story",
    contact: "Contact",
    allJewellery: "All Jewellery",
    menu: "Menu",
    cod: "Cash on Delivery",
    signIn: "Sign in",
    signOut: "Sign out",
    admin: "Admin",
  },
  fr: {
    rings: "Bagues",
    necklaces: "Colliers",
    earrings: "Boucles d’oreilles",
    bracelets: "Bracelets",
    shopBy: "Par catégorie",
    edit: "La nouvelle collection",
    gold: "L’or raconte",
    story: "votre histoire",
    explore: "Voir la collection",
    promise: "Une promesse",
    forever: "en or",
    bridal: "Mariage",
    bridalLink: "Voir les alliances",
    bridalText:
      "Du premier oui à l’échange des vœux, choisissez un solitaire ou des alliances pour célébrer ce moment.",
    day: "Un éclat",
    everyday: "au quotidien",
    chat: "Écrire sur WhatsApp",
    inquire: "Une question sur ce bijou ?",
    greeting: "Bonjour Rita Yazbeck Jewellery, je souhaite en savoir plus sur",
    concierge: "Service personnalisé",
    help: "Nous pouvons vous aider à choisir un cadeau, à trouver votre taille ou à personnaliser un bijou avec une gravure.",
    hours: "Lundi – samedi",
    contactUs: "Contactez-nous",
    payment: "Réglez en espèces à la réception de vos bijoux.",
    goldLabel: "Or poinçonné",
    gift: "Écrin signature",
    giftText: "Présenté dans un écrin Rita Yazbeck.",
    sort: "Trier par",
    low: "Prix croissant",
    high: "Prix décroissant",
    pieces: "Bijoux",
    empty: "Aucun bijou trouvé",
    reset: "Effacer les filtres",
    next: "Collection suivante",
    previous: "Collection précédente",
    close: "Fermer",
    more: "Vous aimerez aussi",
    zoom: "Agrandir l’image",
    newPiece: "Nouveau",
    options: "Tous les styles",
    added: "Ajouté au panier",
    search: "Rechercher",
    searchPlaceholder: "Bagues, colliers, or…",
    account: "Compte",
    wishlist: "Favoris",
    bag: "Panier",
    discover: "Découvrir",
    collections: "Les Collections",
    newArrivals: "Nouveautés",
    viewAll: "Tout voir",
    addToBag: "Ajouter au panier",
    saveWishlist: "Ajouter aux favoris",
    saved: "Enregistré",
    ourStory: "Notre Histoire",
    contact: "Contact",
    allJewellery: "Toute la Joaillerie",
    menu: "Menu",
    cod: "Paiement à la livraison",
    signIn: "Connexion",
    signOut: "Déconnexion",
    admin: "Admin",
  },
  ar: {
    rings: "خواتم",
    necklaces: "قلائد",
    earrings: "أقراط",
    bracelets: "أساور",
    shopBy: "تسوّقي حسب الفئة",
    edit: "المجموعة الجديدة",
    gold: "ذهب يروي",
    story: "حكايتكِ",
    explore: "اكتشفي المجموعة",
    promise: "وعد",
    forever: "من ذهب",
    bridal: "الزفاف",
    bridalLink: "اكتشفي مجوهرات الزفاف",
    bridalText: "من لحظة الخطوبة إلى تبادل العهود، اختاري خاتم سوليتير أو محبسين لهذه المناسبة.",
    day: "بريق",
    everyday: "كل يوم",
    chat: "تواصلي عبر واتساب",
    inquire: "استفسري عن هذه القطعة",
    greeting: "مرحباً، أودّ الاستفسار عن",
    concierge: "خدمة شخصية",
    help: "نساعدكِ في اختيار هدية أو تحديد مقاسكِ أو تخصيص قطعة مجوهرات بنقش مميز.",
    hours: "الاثنين – السبت",
    contactUs: "تواصلي معنا",
    payment: "ادفعي نقداً عند استلام مجوهراتكِ.",
    goldLabel: "ذهب مدموغ",
    gift: "علبة ريتا يزبك",
    giftText: "تُقدَّم كل قطعة في علبة مجوهرات ريتا يزبك.",
    sort: "ترتيب حسب",
    low: "السعر تصاعدياً",
    high: "السعر تنازلياً",
    pieces: "قطع",
    empty: "لا توجد قطع مطابقة",
    reset: "مسح الفلاتر",
    next: "المجموعة التالية",
    previous: "المجموعة السابقة",
    close: "إغلاق",
    more: "قد يعجبكِ أيضاً",
    zoom: "تكبير الصورة",
    newPiece: "جديد",
    options: "كل التصاميم",
    added: "أضيف إلى الحقيبة",
    search: "بحث",
    searchPlaceholder: "ابحث عن خواتم، قلائد، ذهب…",
    account: "حسابي",
    wishlist: "المفضلة",
    bag: "الحقيبة",
    discover: "اكتشفي",
    collections: "المجموعات",
    newArrivals: "وصل حديثاً",
    viewAll: "عرض الكل",
    addToBag: "أضف إلى الحقيبة",
    saveWishlist: "أضف إلى المفضلة",
    saved: "محفوظ",
    ourStory: "قصتنا",
    contact: "تواصل معنا",
    allJewellery: "كل المجوهرات",
    menu: "القائمة",
    cod: "الدفع عند الاستلام",
    signIn: "تسجيل الدخول",
    signOut: "تسجيل الخروج",
    admin: "الإدارة",
  },
} satisfies Record<Lang, Record<string, string>>;
export type Key = keyof (typeof dict)["en"];

const catLabels: Record<Lang, Record<string, string>> = {
  en: {},
  fr: {
    women: "Femme",
    men: "Homme",
    kids: "Bébés & Enfants",
    bridal: "Fiançailles & Mariage",
    collections: "Collections",
  },
  ar: {
    women: "نساء",
    men: "رجال",
    kids: "أطفال ورضّع",
    bridal: "خطوبة وزفاف",
    collections: "المجموعات",
  },
};

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key) => string;
  cat: (id: string, fallback: string) => string;
};
const I18n = createContext<Ctx>({
  lang: "en",
  setLang: () => {},
  t: (k) => dict.en[k],
  cat: (_i, f) => f,
});

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const s = localStorage.getItem("ry-lang");
    if (s === "fr" || s === "ar") setLangState(s);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("ry-lang", l);
  };
  return (
    <I18n.Provider
      value={{ lang, setLang, t: (k) => dict[lang][k], cat: (id, f) => catLabels[lang][id] ?? f }}
    >
      {children}
    </I18n.Provider>
  );
}
export const useI18n = () => useContext(I18n);
