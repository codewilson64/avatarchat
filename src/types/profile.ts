export interface UserProfile {
  id: string;
  displayName: string;
  username: string;
  bio: string;
  email: string;
  profileImage: string | null;
  memberSince: string;
}
