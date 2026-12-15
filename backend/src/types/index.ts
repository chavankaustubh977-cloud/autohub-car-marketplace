export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  profileImage: string | null;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: Date | string;
  updatedAt?: Date | string;
}

export interface UploadedImageResult {
  imageUrl: string;
  publicId: string;
}

