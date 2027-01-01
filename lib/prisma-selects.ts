export const userSelect = {
  id: true,
  name: true,
  email: true,
  plan: true,
  subscriptionCredits: true,
  purchasedCredits: true,
  subscription: true,
  isProfileUpdated: true,
} as const;

export const transactionSelect = {
  id: true,
  amount: true,
  type: true,
  description: true,
  subscriptionDelta: true,
  purchasedDelta: true,
  createdAt: true,
  creditChanges: true,
} as const;

export const tripSelect = {
  id: true,
  destination: true,
  days: true,
  budget: true,
  travelStyle: true,
  travelGroup: true,
  interests: true,
  userId: true,
  createdAt: true,
  updatedAt: true,
  itineraryStatus: true,
  itinerary: true,
  weather: true,
  startDate: true,
  travelers: true,
  arrivalTime: true,
  departureTime: true,
  thumbnailUrl: true,
  coverUrl: true,
  imageUrl: true,
  imagePhotographer: true,
  imagePhotographerUrl: true,
};

export const activitySelect = {
  title: true,
  subtitle: true,
  type: true,
  createdAt: true,
};

export const recentTripsSelect = {
    destination: true,
    title: true,
    budget: true,
    travelGroup: true,
    createdAt: true,
    thumbnailUrl: true
}
