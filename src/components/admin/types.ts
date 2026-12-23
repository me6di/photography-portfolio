export type AdminTab = "collections" | "profile";

export interface AdminCollectionListItem {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string;
  coverWidth: number;
  coverHeight: number;
  order: number;
  isPublished: boolean;
  _count: {
    photos: number;
  };
}

export interface AdminPhoto {
  id: string;
  collectionId: string;
  title: string;
  description: string | null;
  imageUrl: string;
  width: number;
  height: number;
  order: number;
}

export interface AdminCollectionDetail {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  coverImageUrl: string;
  coverWidth: number;
  coverHeight: number;
  order: number;
  isPublished: boolean;
  photos: AdminPhoto[];
}

export interface AdminProfilePhoto {
  id: string;
  imageUrl: string;
  altText: string;
  width: number;
  height: number;
  order: number;
}

export interface AdminProfile {
  id: string;
  siteTitle: string;
  headerTitle: string;
  siteSubtitle: string;
  ownerName: string;
  userAgreement: string;
  bioTitle: string;
  bioContent: string;
  contactEmail: string;
  faviconUrl: string | null;
  photos: AdminProfilePhoto[];
}

export interface AdminIdentity {
  id: string;
  email: string;
}
