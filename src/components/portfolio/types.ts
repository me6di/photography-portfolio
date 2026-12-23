export interface PublicPhoto {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string;
  width: number;
  height: number;
}

export interface PublicProfilePhoto {
  id: string;
  imageUrl: string;
  altText: string;
  width: number;
  height: number;
}
