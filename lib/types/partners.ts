export interface Product {
  id: string; 
  name: string;
  description: string;
  price: number;
  discountPercentage: number;
  imageUrl: string;
  category: string;
  stock: number;
  isActive: boolean;
  createdAt: string; 
  updatedAt: string;
  partnerId: string;
}

export interface Partner {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  address: string;
  website: string;
  description: string;
  businessType: string;
  avatarUrl: string;
  coverImageUrl: string;
  rating: number;
  socialMediaLinks: string;
  discountPercentage: number;
  createdAt: string; 
  products: Product[]; 
}

export type PartnerList = Partner[];