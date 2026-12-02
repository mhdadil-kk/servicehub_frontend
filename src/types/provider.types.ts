
import type { ProviderDocumentEntry } from "./domain.types";

export interface Provider {
  _id: string;
  userId: { _id: string; name: string; email?: string; phone?: string; profilePhoto?: string };
  bio?: string;
  profilePhoto?: string;
  serviceId?: { _id: string; name: string; description?: string };
  hourlyRate?: number;
  serviceRadius?: number;
  address?: string;
  location?: { type: string; coordinates: number[] }; 
  averageRating?: number;
  totalReviews?: number;
  onboardingStatus?: "pending" | "in_review" | "approved" | "rejected" | string;
  onboardingStep?: number;
  rejectionReason?: string;
  documents?: ProviderDocumentEntry[];
  bankDetails?: {
    accountHolderName?: string;
    bankName?: string;
    accountNumber?: string;
    routingNumber?: string;
  };
}

export interface Review {
  _id: string;
  bookingId: string;
  providerId: string;
  userId: { _id: string; name: string; profilePhoto?: string };
  rating: number;
  reviewText: string;
  likedByProvider: boolean;
  created_at: string;
  updated_at: string;
}

export function calculateDistanceKm(
  userCoords: [number, number] | null,
  providerCoords?: number[]
): string | null {
  if (!userCoords || !providerCoords || providerCoords.length < 2) {
    return null;
  }
  const [lat1, lon1] = userCoords;
  const [lon2, lat2] = providerCoords;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  const km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return `${km.toFixed(1)} km away`;
}
