import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

vi.mock("@/server/db", () => ({
  prisma: {},
}));

vi.mock("@/server/user/actions", () => ({
  updateProfile: vi.fn(),
}));

vi.mock("@/server/user/get-demo-user", () => ({
  getDemoUser: vi.fn(),
}));
