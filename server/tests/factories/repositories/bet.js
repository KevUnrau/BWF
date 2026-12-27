import { mockUser } from "../../fixtures/repositories/auth.js";

export const createStanding = ({
  points = 0,
  userId = mockUser.id,
  username = mockUser.username,
  updatedAt = new Date("2026-11-09T18:00:00.000Z"),
  correctBets = 0,
} = {}) => ({
  points,
  users: {
    id: userId,
    username: username,
  },
  updated_at: updatedAt,
  correct_bets: correctBets,
});

export const createCalcPoints = ({
  sessionId = 1,
  userId = mockUser.id,
  points = 0,
} = {}) => ({
  betting_session_id: sessionId,
  user_id: userId,
  _sum: { points: points },
});

export const createCountCorrectBets = ({
  sessionId = 1,
  userId = mockUser.id,
  correctBets = 1,
} = {}) => ({
  betting_session_id: sessionId,
  user_id: userId,
  _count: { id: correctBets },
});
