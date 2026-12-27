import { vi } from "vitest";
import * as betRepository from "../../../src/repositories/betRepository.js";

vi.mock("../../../src/repositories/betRepository.js", () => ({
  findBetsByMatch: vi.fn(),
  calcPoints: vi.fn(),
  updateStanding: vi.fn(),
  updateBet: vi.fn(),
  createSession: vi.fn(),
  createStandings: vi.fn(),
  findSessionById: vi.fn(),
  upsertBets: vi.fn(),
  findSessions: vi.fn(),
  findSessionByName: vi.fn(),
  deleteStanding: vi.fn(),
  deleteBets: vi.fn(),
  deleteSession: vi.fn(),
  findBets: vi.fn(),
  findStandings: vi.fn(),
  findPredictionAccuracies: vi.fn(),
  countCorrectBets: vi.fn(),
}));

export default betRepository;
