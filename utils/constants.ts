import {
  Compass,
  CreditCard,
  Gem,
  HeartPlus,
  LayoutDashboard,
  Map,
  Mountain,
  Parasol,
  Plane,
  RockingChair,
  Sparkles,
  Store,
  Ticket,
  TreePine,
  UserRoundPen,
} from "lucide-react";

export const ITINERARY_GENERATION_COST = 5;

export const FREE_ALLOCATION_CREDITS = 10;

export const TRANSACTIONS_TABLE_LIMIT = 4;

export const AUTH_ROUTE = ["/login", "/register"];

export const SIDE_BAR_OPTIONS = [
  {
    icon: LayoutDashboard,
    name: "Dashboard",
  },
  {
    icon: Plane,
    name: "My Trips",
  },
  {
    icon: Sparkles,
    name: "AI Planner",
  },
  {
    icon: HeartPlus,
    name: "Favourites",
  },
  {
    icon: CreditCard,
    name: "Billing",
  },
  {
    icon: UserRoundPen,
    name: "Profile",
  },
];

export const PLANNER_FORM_INPUTS = [
  {
    icon: "L",
    label: "destination",
    name: "destination",
    type: "text",
  },
  {
    icon: "L",
    label: "days",
    name: "days",
    type: "number",
  },
];

export const TRAVEL_STYLE = [
  {
    icon: Mountain,
    label: "Adventure",
    selected: false,
  },
  {
    icon: TreePine,
    label: "Nature",
    selected: false,
  },
  {
    icon: Gem,
    label: "Luxury",
    selected: false,
  },
  {
    icon: RockingChair,
    label: "Relaxed",
    selected: false,
  },
  {
    icon: Store,
    label: "Culture",
    selected: false,
  },
  {
    icon: Parasol,
    label: "Beaches",
    selected: false,
  },
];

export const TRAVEL_GROUPS = ["Solo", "Couple", "Family", "Friends"];

export const AVAILABLE_PLANS = [
  {
    iconName: Ticket,
    header: "Free",
    price: 0,
    credits: 10,
    description: "10 initial credits",
    list: [
      "Basic AI itinerary generation",
      "Live weather information",
      "Route optimization",
      "Basic customization",
    ],
    actionText: "Free",
    wrapperStyle: "border-border",
    iconStyle: "bg-muted text-muted-foreground",
  },
  {
    iconName: Sparkles,
    header: "Explorer",
    price: 449,
    credits: 100,
    description: "100 monthly subscription credits",
    list: [
      "Everything in Free",
      "Advanced itinerary customization",
      "Live weather information",
      "Route optimization",
    ],
    actionText: "Explorer",
    wrapperStyle: "border-primary/50 shadow-soft ring-1 ring-primary/15",
    iconStyle: "bg-accent text-accent-foreground",
  },
  {
    iconName: Map,
    header: "Adventurer",
    price: 699,
    credits: 300,
    description: "300 monthly subscription credits",
    list: [
      "Everything in Explorer",
      "Advanced travel customization",
      "Priority itinerary generation",
    ],
    actionText: "Adventurer",
    wrapperStyle: "border-chart-2/40",
    iconStyle: "bg-chart-2/10 text-chart-2",
  },
];

export const MORE_CREDITS = [
  {
    packName: "Starter",
    credits: 20,
    price: 99,
  },
  {
    packName: "Explorer",
    credits: 60,
    price: 249,
  },
  {
    packName: "Adventurer",
    credits: 150,
    price: 499,
  },
];

export const CREDIT_PACKS = {
  STARTER: {
    credits: 20,
    amount: 9900,
    name: "Starter Credit Pack",
  },
  EXPLORER: {
    credits: 60,
    amount: 24900,
    name: "Explorer Credit Pack",
  },
  ADVENTURER: {
    credits: 150,
    amount: 49900,
    name: "Adventurer Credit Pack",
  },
} as const;

export const SUBSCRIPTION_PLANS = {
  EXPLORER: {
    name: "Explorer",
    amount: 44900, // ₹449 in paise
    credits: 100,
    stripePriceId: process.env.STRIPE_EXPLORER_PRICE_ID!,
  },
  ADVENTURER: {
    name: "Adventurer",
    amount: 69900, // ₹699 in paise
    credits: 300,
    stripePriceId: process.env.STRIPE_ADVENTURER_PRICE_ID!,
  },
} as const;
