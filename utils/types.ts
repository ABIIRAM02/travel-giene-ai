import { Subscription } from "@/lib/generated/prisma/client";
import { CreditTransactionType } from "@/lib/generated/prisma/enums";
import { Itinerary } from "@/validators/itinerary.schema";
import { DefaultSession } from "next-auth";

export interface profileSelect {
  id: string;
  name: string;
  email: string;
  subscriptionCredits: number;
  purchasedCredits: number;
  plan: string;
  isProfileUpdated: boolean;
  subscription: Subscription;
}

export type tripSelect = {
  id: string;
  destination: string;
  days: number;
  budget: number;
  travelStyle: string[];
  travelGroup: string;
  interests: string[];
  userId: string;
  createdAt: string;
  updatedAt: string;
  itineraryStatus: string;
  itinerary?: Itinerary;
  weather?: WeatherForecastResult;
  thumbnailUrl: string;
  coverUrl: string;
  imageUrl: string;
  imagePhotographer: string;
  imagePhotographerUrl: string;
  travelers: number;
  startDate: string;
  arrivalTime: string;
  departureTime: string;
};

export type recentTripsSelect = {
    destination: string;
    title: string;
    budget: number;
    travelGroup: string;
    createdAt: string;
    thumbnailUrl: string;
}

export interface tripResponse {
  message: string;
  trip?: tripSelect;
}

export interface tripsResponse {
  message: string;
  trips: tripSelect[];
}

export interface recentTripsResponse {
  message: string;
  totalTrips:number;
  recentTrips: recentTripsSelect[];
}

export type PlaceCandidate = {
  id: string;
  latitude: number;
  longitude: number;
  tags: Record<string, string>;
};

export type SourceResult = {
  candidates: PlaceCandidate[];
  complete: boolean;
};

export type LivePlace = {
  id: string;
  name: string;
  category: string;
  latitude: number;
  longitude: number;
  description?: string;
  website?: string;
  wikidata?: string;
  wikipedia?: string;
  openingHours?: string;
};

export type RouteStop = {
  name: string;
  latitude: number;
  longitude: number;
};

export type RouteLeg = {
  from: string;
  to: string;
  distanceKm: number;
  durationMinutes: number;
};

export type OsrmMultiRouteResponse = {
  code: string;
  routes: {
    legs: {
      distance: number;
      duration: number;
    }[];
  }[];
};

export type WeatherForecastDay = {
  date: string;
  dayOfWeek: string;
  temperatureMax: number;
  temperatureMin: number;
  condition: string;
};

export type WeatherForecastResult = {
  status: string;
  days: WeatherForecastDay[];
  message?: string;
};

export type CreditTransaction = {
  transactions: {
    id: string;
    type: CreditTransactionType;
    createdAt: Date;
    amount: number;
    description: string | null;
    subscriptionDelta: number;
    purchasedDelta: number;
    creditChanges: number;
  }[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export type TransactionResponse = {
  message: string;
  creditTransactions: CreditTransaction;
};


declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId: string;
  }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];

    provider?: string;
  }
}