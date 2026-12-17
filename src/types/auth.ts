export type User = {
  id: number;
  fullName: string;
  email: string;
  role: "customer" | "admin";
  createdAt?: string;
};

export type AuthResponse = {
  user: User;
  token: string;
};
