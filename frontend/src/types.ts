export type Role = "bidder" | "seller" | "admin";

export type AuthUser = {
  userId: number;
  username?: string;
  role: Role;
} | null;
