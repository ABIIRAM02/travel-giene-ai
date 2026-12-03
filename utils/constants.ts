import { Compass, CreditCard, Gem, HeartPlus, LayoutDashboard, Mountain, Parasol, Plane, RockingChair, Sparkles, Store, Ticket, TreePine, UserRoundPen } from "lucide-react";


export const ITINERARY_GENERATION_COST = 5;

export const FREE_ALLOCATION_CREDITS = 10;

export const TRANSACTIONS_TABLE_LIMIT = 4;

export const AUTH_ROUTE = ["/login", "/register"];

export const SIDE_BAR_OPTIONS = [
    {
        icon: LayoutDashboard,
        name:'Dashboard'
    },
    {
        icon: Plane,
        name:'My Trips'
    },
    {
        icon: Sparkles,
        name:'AI Planner'
    },
    {
        icon: HeartPlus,
        name:'Favourites'
    },
    {
        icon: CreditCard,
        name:'Billing'
    },
    {
        icon: UserRoundPen,
        name:'Profile'
    },
]

export const PLANNER_FORM_INPUTS = [
    {
        icon:'L',
        label:'destination',
        name:'destination',
        type:'text'
    },
    {
        icon:'L',
        label:'days',
        name:'days',
        type:'number'
    },
]

export const TRAVEL_STYLE = [
    {
        icon: Mountain,
        label:'Adventure',
        selected: false
    },
    {
        icon: TreePine,
        label:'Nature',
        selected: false
    },
    {
        icon: Gem,
        label:'Luxury',
        selected: false
    },
    {
        icon: RockingChair,
        label:'Relaxed',
        selected: false
    },
    {
        icon: Store,
        label:'Culture',
        selected: false
    },
    {
        icon: Parasol,
        label:'Beaches',
        selected: false
    },
]

export const TRAVEL_GROUPS = ["Solo", "Couple", "Family", "Friends"];

export const AVAILABLE_PLANS = [
    {
        iconName:Ticket,
        header:'Free',
        price:0,
        description:'10 initial credits',
        list:[
            'Basic AI itinerary generation',
            'Live weather information',
            'Route optimization',
            'Basic customization'
        ],
        actionText:'Free',
        wrapperStyle:'border-border',
        iconStyle:'bg-muted text-muted-foreground'
    },
    {
        iconName:Sparkles,
        header:'Explorer',
        price:199,
        description:'100 monthly subscription credits',
        list:[
            'Everything in Free',
            'Advanced itinerary customization',
            'Live weather information',
            'Route optimization'
        ],
        actionText:'Explorer',
        wrapperStyle:'border-primary/50 shadow-soft ring-1 ring-primary/15',
        iconStyle:'bg-accent text-accent-foreground'
    },
    {
        iconName:Compass,
        header:'Adventurer',
        price:399,
        description:'300 monthly subscription credits',
        list:[
            'Everything in Explorer',
            'Advanced travel customization',
            'Priority itinerary generation'
        ],
        actionText:'Adventurer',
        wrapperStyle:'border-chart-2/40',
        iconStyle:'bg-chart-2/10 text-chart-2'
    },
]

export const MORE_CREDITS = [
    {
        packName:'Starter Pack',
        credits:20,
        price:99,
    },
    {
        packName:'Explorer Pack',
        credits:60,
        price:249,
    },
    {
        packName:'Adventurer Pack',
        credits:150,
        price:499,
    },
]