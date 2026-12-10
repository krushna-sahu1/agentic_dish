/**
 * Everything that describes THIS business in words. Point the app at another
 * restaurant by editing this file (and the rows in `restaurant_settings` and the
 * menu tables). Prices, hours and fees stay in the database; nothing here is a
 * number the app computes with. Client-safe: no server imports.
 */
export const BRAND = {
  name: "Agentic Dish",
  tagline: "A South Indian kitchen with an AI host that takes your order.",
  description: "Crisp dosas, Chettinad curries and an AI host that takes your order. Delivery, pickup or dine-in in Bengaluru.",
} as const;

export const BUSINESS = {
  /** Used in page titles and the AI host's introduction. */
  cuisine: "South Indian",
  city: "Bengaluru",
  /** UTC offset the AI must use in datetimes, and how it names the zone. */
  utcOffset: "+05:30",
  zoneName: "IST",
  /** The About page's opening paragraph. */
  story:
    "We started as a small tiffin counter in Indiranagar, grinding our own dosa batter every night. Today the kitchen cooks across the South: crisp dosas and filter coffee, Chettinad pepper curries, Kerala fish curry and appam with stew.",
  aboutPrompt: { label: "Ask about our curries", message: "Tell me about your curries" },
  menuDescription: "Dosas, idli and vada, rice, curries, snacks, drinks and desserts.",
  searchPlaceholder: "Search dosa, biryani, appam…",
  chatPlaceholder: "e.g. add one masala dosa",
  /** Starter prompts in the customer chat. */
  chatSuggestions: [
    { title: "What's spicy?", message: "Which dishes are spicy?" },
    { title: "Veg meal under ₹300", message: "Suggest a veg meal under ₹300" },
    { title: "Add my usual", message: "Add my usual to the cart" },
    { title: "Track my order", message: "Where's my food?" },
  ],
  /** Words customers use → words on this menu. */
  searchSynonyms: {
    coffee: ["filter coffee"],
    tea: ["masala chai", "chai"],
    shrimp: ["prawn"],
    kheer: ["payasam"],
    buttermilk: ["neer mor"],
    chaas: ["neer mor"],
    sweet: ["desserts"],
    drink: ["beverages"],
    drinks: ["beverages"],
  } as Record<string, string[]>,
  /** Category slugs that play each role when the host builds a combo. */
  comboCategories: {
    mains: ["dosa", "rice", "curries", "idli-vada"],
    breakfast: ["dosa", "idli-vada"],
    sides: ["snacks"],
    drinks: ["beverages"],
    desserts: ["desserts"],
  },
  /** "What goes well with spicy food?", best first, with the reason shown. */
  coolingPicks: {
    "neer-mor": "Spiced buttermilk cools the palate instantly",
    "curd-rice": "Curd rice is the classic South Indian cool-down",
    "mango-lassi": "Creamy mango lassi soothes chilli burn",
  } as Record<string, string>,
} as const;
