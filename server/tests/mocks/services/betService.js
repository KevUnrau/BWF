import { vi } from "vitest";
import * as betService from "../../../src/services/betService.js";

vi.mock("../../../src/services/betService.js", () => ({
  putBets: vi.fn(),
  closeMatchday: vi.fn(),
  createSession: vi.fn(),
  deleteSession: vi.fn(),
  getStandings: vi.fn(),
}));

export default betService;
