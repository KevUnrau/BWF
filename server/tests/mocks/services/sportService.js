import { vi } from "vitest";
import * as sportService from "../../../src/services/sportService.js";

vi.mock("../../../src/services/sportService.js", () => ({
  getRoundsBySession: vi.fn(),
  getMatchesBySession: vi.fn(),
}));

export default sportService;
