import type { AuthSession, LoginPayload, SignupPayload, User } from "@/src/types/auth.types";

const mockUser: User = {
  id: "usr_9012",
  name: "Kunal Player",
  email: "kunal@example.com",
  phone: "9876543210",
  kycStatus: "verified",
  role: "user",
  balance: 0,
};

function wait(ms = 450): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthSession> {
    await wait();

    return {
      token: `mock-token-${payload.phone}`,
      user: {
        ...mockUser,
        phone: payload.phone,
      },
    };
  },

  async signup(payload: SignupPayload): Promise<AuthSession> {
    await wait();

    return {
      token: `mock-token-${payload.email}`,
      user: {
        id: `usr_${Date.now()}`,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        kycStatus: "pending",
        role: "user",
        balance: 0,
      },
    };
  },

  async getCurrentUser(): Promise<User> {
    await wait(250);
    return mockUser;
  },
};
