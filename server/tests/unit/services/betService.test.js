import { vi, describe, it, expect, beforeEach } from "vitest";
//important to import mock modules before the service, else the service uses the original modules
import prisma, { tx } from "../../mocks/modules/prisma.js";
import groupRepository from "../../mocks/repositories/groupRepository.js";
import betRepository from "../../mocks/repositories/betRepository.js";
import sportRepository from "../../mocks/repositories/sportRepository.js";
import { groupRoles, mockGroup } from "../../fixtures/repositories/group.js";
import { createMember } from "../../factories/repositories/group.js";
import { mockMatches } from "../../fixtures/repositories/sport.js";
import {
  mockBets,
  mockSession,
  mockFindPredictionAccuracies,
} from "../../fixtures/repositories/bet.js";
import {
  createCalcPoints,
  createStanding,
  createCountCorrectBets,
} from "../../factories/repositories/bet.js";
import { createUser } from "../../factories/repositories/auth.js";
import * as betService from "../../../src/services/betService.js";

describe("evaluateBet", () => {
  it("returns 3 for an exact prediction", () => {
    const prediction = { homeGoals: 3, awayGoals: 1 };
    const result = { homeGoals: 3, awayGoals: 1 };

    expect(
      betService.evaluateBet(
        result.homeGoals,
        result.awayGoals,
        prediction.homeGoals,
        prediction.awayGoals,
      ),
    ).toEqual({ points: 3, predictionAccuracy: "exact" });
  });

  it.each([
    {
      description: "draw",
      prediction: { homeGoals: 1, awayGoals: 1 },
      matchResult: { homeGoals: 4, awayGoals: 4 },
    },
    {
      description: "home team wins",
      prediction: { homeGoals: 2, awayGoals: 1 },
      matchResult: { homeGoals: 3, awayGoals: 1 },
    },
    {
      description: "away team wins",
      prediction: { homeGoals: 2, awayGoals: 3 },
      matchResult: { homeGoals: 2, awayGoals: 5 },
    },
  ])(
    "returns 1 for predicting $description but not the exact score",
    ({ prediction, matchResult }) => {
      expect(
        betService.evaluateBet(
          matchResult.homeGoals,
          matchResult.awayGoals,
          prediction.homeGoals,
          prediction.awayGoals,
        ),
      ).toEqual({ points: 1, predictionAccuracy: "result" });
    },
  );

  it.each([
    {
      description: "predicting home team wins while the match draws.",
      prediction: { homeGoals: 3, awayGoals: 1 },
      matchResult: { homeGoals: 4, awayGoals: 4 },
    },
    {
      description: "predicting home team wins while the away team wins.",
      prediction: { homeGoals: 3, awayGoals: 1 },
      matchResult: { homeGoals: 1, awayGoals: 3 },
    },
  ])("returns 0 for $description", ({ prediction, matchResult }) => {
    expect(
      betService.evaluateBet(
        matchResult.homeGoals,
        matchResult.awayGoals,
        prediction.homeGoals,
        prediction.awayGoals,
      ),
    ).toEqual({ points: 0, predictionAccuracy: "incorrect" });
  });
});

describe("sortStandings", () => {
  const standings = [
    //user 1 has the least points and should be fifth
    {
      user: {
        id: 1,
        name: "user_1",
      },
      points: 15,
      correctBets: 3,
    },
    //user 2 has the same points and correct bets as user 4, but based on the alphabetical order of the name should be third
    {
      user: {
        id: 2,
        name: "user_2",
      },
      points: 20,
      correctBets: 4,
    },
    //user 3 has the same points as users 2 and 4 but the most correct bets, should be second
    {
      user: {
        id: 3,
        name: "user_3",
      },
      points: 20,
      correctBets: 5,
    },
    //user 4 has the same points and correct bets as user 2, but based on the alphabetical order of the name should be fourth
    {
      user: {
        id: 4,
        name: "user_4",
      },
      points: 20,
      correctBets: 4,
    },
    //user 5 has most points and should be first
    {
      user: {
        id: 5,
        name: "user_5",
      },
      points: 21,
      correctBets: 1,
    },
  ];

  const sortedStandings = [
    {
      user: {
        id: 5,
        name: "user_5",
      },
      points: 21,
      correctBets: 1,
    },
    {
      user: {
        id: 3,
        name: "user_3",
      },
      points: 20,
      correctBets: 5,
    },
    {
      user: {
        id: 2,
        name: "user_2",
      },
      points: 20,
      correctBets: 4,
    },
    {
      user: {
        id: 4,
        name: "user_4",
      },
      points: 20,
      correctBets: 4,
    },
    {
      user: {
        id: 1,
        name: "user_1",
      },
      points: 15,
      correctBets: 3,
    },
  ];
  it("sorts the standings. 1. Prio: Points, 2.Prio: Correct Bets, 3.Prio: Alphabetical order of the Name", () => {
    expect(standings.sort(betService.sortStandings)).toEqual(sortedStandings);
  });
});

describe("closeMatchday", () => {
  const body = {
    competition: 1,
    season: 1,
    matchday: {
      match_status: { name: "in progress" },
      round: 1,
      status_id: 3,
    },
    matches: [
      { id: 1, homeGoals: 1, awayGoals: 2 },
      { id: 2, homeGoals: 3, awayGoals: 3 },
    ],
  };

  const recalculate = false;
  const sessionId = 1;

  const calcPoints = [
    createCalcPoints({ sessionId: sessionId, userId: 1, points: 10 }),
    createCalcPoints({ sessionId: sessionId, userId: 2, points: 0 }),
    createCalcPoints({ sessionId: sessionId, userId: 3, points: null }),
  ];

  const correctBets = [
    createCountCorrectBets({ sessionId, userId: 1, correctBets: 2 }),
  ];

  beforeEach(() => {
    betRepository.findBetsByMatch.mockResolvedValue(mockBets);
    betRepository.calcPoints.mockResolvedValue(calcPoints);
    betRepository.findPredictionAccuracies.mockResolvedValue(
      mockFindPredictionAccuracies,
    );
    betRepository.countCorrectBets.mockResolvedValue(correctBets);
  });

  it("throws a not found error because the matchday does not exist.", async () => {
    sportRepository.findMatchdayStatus.mockResolvedValue(null);

    await expect(betService.closeMatchday(body, recalculate)).rejects.toThrow(
      "Matchday not found.",
    );

    expect(sportRepository.findMatchdayStatus).toHaveBeenCalledWith(
      body.competition,
      body.season,
      body.matchday.round,
    );
  });

  it("throws a conflict error because the matchday is not in progress.", async () => {
    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "closed" },
    });

    await expect(betService.closeMatchday(body, recalculate)).rejects.toThrow(
      "You can't close a matchday that is not in progress.",
    );
  });

  it("it throws a conflict error because the matchday is not closed.", async () => {
    const recalculate = true;

    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "in progress" },
    });

    await expect(betService.closeMatchday(body, recalculate)).rejects.toThrow(
      "You can't recalculate a matchday that is not closed.",
    );
  });

  it("closes a matchday", async () => {
    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "in progress" },
    });

    await betService.closeMatchday(body, recalculate);

    expect(sportRepository.findMatchdayStatus).toHaveBeenCalledWith(
      body.competition,
      body.season,
      body.matchday.round,
    );

    expect(sportRepository.updateMatch).toHaveBeenCalledTimes(
      body.matches.length,
    );
    expect(sportRepository.updateMatch).toHaveBeenCalledWith({
      matchId: body.matches[0].id,
      homeGoals: body.matches[0].homeGoals,
      awayGoals: body.matches[0].awayGoals,
      db: tx,
    });

    expect(betRepository.findBetsByMatch).toHaveBeenCalledTimes(
      body.matches.length,
    );
    expect(betRepository.findBetsByMatch).toHaveBeenCalledWith(
      body.matches[0].id,
      tx,
    );

    expect(betRepository.updateBet).toHaveBeenCalledTimes(4);
    expect(betRepository.updateBet).toHaveBeenCalledWith(
      mockBets[0].id,
      1,
      mockFindPredictionAccuracies[1].id,
      tx,
    );

    expect(betRepository.calcPoints).toHaveBeenCalledTimes(1);

    expect(betRepository.updateStanding).toHaveBeenCalledTimes(
      calcPoints.length,
    );
    expect(betRepository.updateStanding).toHaveBeenCalledWith(
      calcPoints[0].betting_session_id,
      calcPoints[0].user_id,
      calcPoints[0]._sum.points,
      correctBets[0]._count.id,
      tx,
    );

    //checks if null value for points and no found correct bets has been transformed to 0
    expect(betRepository.updateStanding).toHaveBeenCalledWith(
      calcPoints[1].betting_session_id,
      calcPoints[1].user_id,
      0,
      0,
      tx,
    );

    expect(betRepository.updateStanding).toHaveBeenCalledWith(
      calcPoints[2].betting_session_id,
      calcPoints[2].user_id,
      0,
      0,
      tx,
    );

    expect(sportRepository.updateMatchdayStatus).toHaveBeenCalledWith({
      status: 2,
      matchday: 1,
      competitionId: 1,
      seasonId: 1,
      db: tx,
    });

    expect(sportRepository.updateMatchdayStatus).toHaveBeenCalledWith({
      status: 3,
      matchday: 2,
      competitionId: 1,
      seasonId: 1,
      db: tx,
    });
  });

  it("recalculates an already closed matchday", async () => {
    const recalculate = true;

    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "closed" },
    });

    await betService.closeMatchday(body, recalculate);

    expect(sportRepository.updateMatchdayStatus).not.toHaveBeenCalled();
  });
});

describe("createSession", () => {
  const body = {
    groupId: 1,
    competition: 1,
    season: 1,
    name: "testSession",
  };

  const members = [
    createMember({ id: 1, userId: 1, role: groupRoles.admin.name }),
    createMember({ id: 2, userId: 2, role: groupRoles.member.name }),
  ];

  it("throws a conflict error because the session name is already in use.", async () => {
    betRepository.findSessionByName.mockResolvedValue({ id: 1 });

    await expect(betService.createSession(body)).rejects.toThrow(
      "Session name already in use. Please choose a different one.",
    );

    expect(betRepository.findSessionByName).toHaveBeenCalledWith(
      body.groupId,
      body.name,
    );
  });

  it("creates a betting session", async () => {
    const mockSession = {
      id: 10,
      group_id: body.groupId,
      competition_id: body.competition,
      season_id: body.season,
      name: body.name,
    };

    betRepository.findSessionByName.mockResolvedValue(null);

    betRepository.createSession.mockResolvedValue(mockSession);

    groupRepository.findMembersByGroup.mockResolvedValue(members);

    await betService.createSession(body);

    expect(betRepository.createSession).toHaveBeenCalledWith(body, tx);

    expect(groupRepository.findMembersByGroup).toHaveBeenCalledWith(
      body.groupId,
      tx,
    );

    expect(betRepository.createStandings).toHaveBeenCalledWith(
      mockSession.id,
      [{ id: members[0].user_id }, { id: members[1].user_id }],
      tx,
    );
  });
});

describe("deleteSession", () => {
  const sessionName = "session";

  it("throws a not found error because the session does not exist.", async () => {
    betRepository.findSessionByName.mockResolvedValue(null);

    await expect(
      betService.deleteSession(mockGroup.id, sessionName),
    ).rejects.toThrow("Session does not exist.");

    expect(betRepository.findSessionByName).toHaveBeenCalledWith(
      mockGroup.id,
      sessionName,
    );
  });

  it("deletes a session.", async () => {
    betRepository.findSessionByName.mockResolvedValue({ id: 1 });
    betRepository.deleteSession(mockGroup.id, sessionName);

    betService.deleteSession(mockGroup.id, sessionName);

    expect(betRepository.deleteSession).toHaveBeenCalledWith(
      mockGroup.id,
      sessionName,
    );
  });
});

describe("putBets", async () => {
  const body = {
    groupId: 2,
    session: 1,
    round: 10,
    user: 1,
    bets: [
      { id: 91, homeGoals: 1, awayGoals: 2 },
      { id: 92, homeGoals: 2, awayGoals: 1 },
      { id: 93, homeGoals: 2, awayGoals: 1 },
      { id: 94, homeGoals: 2, awayGoals: 0 },
      { id: 95, homeGoals: 3, awayGoals: 1 },
      { id: 96, homeGoals: 2, awayGoals: 1 },
      { id: 97, homeGoals: 2, awayGoals: 2 },
      { id: 98, homeGoals: 3, awayGoals: 1 },
      { id: 99, homeGoals: 1, awayGoals: 1 },
    ],
  };

  beforeEach(() => {
    betRepository.findSessionById.mockResolvedValue(mockSession);

    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "in progress" },
    });
  });

  sportRepository.findMatches.mockResolvedValue(mockMatches);

  it("throws a conflict error because the matchday is closed.", async () => {
    sportRepository.findMatchdayStatus.mockResolvedValue({
      match_status: { name: "closed" },
    });

    await expect(betService.putBets(body)).rejects.toThrow(
      "Matchday is already closed.",
    );
  });

  it("throws a conflict error because the matchday has already started.", async () => {
    vi.setSystemTime(new Date("2026-11-20T19:31:00Z"));

    await expect(betService.putBets(body)).rejects.toThrow(
      "Matchday has already started.",
    );
  });

  it("upserts a users bet.", async () => {
    vi.setSystemTime(new Date("2026-11-20T19:30:00Z"));

    betRepository.upsertBets.mockResolvedValue();

    await betService.putBets(body);

    expect(betRepository.upsertBets).toHaveBeenCalledOnce();
  });
});

describe("getStandings", () => {
  const bettingSessionId = 1;
  const groupId = 1;

  const users = [
    createUser({ id: 1, username: "user_1" }),
    createUser({ id: 2, username: "user_2" }),
    createUser({ id: 3, username: "user_3" }),
    createUser({ id: 4, username: "user_4" }),
  ];

  const groupMembers = [
    createMember({
      id: 1,
      userId: users[0].id,
      role: groupRoles.admin.name,
    }),
    createMember({
      id: 2,
      userId: users[1].id,
      role: groupRoles.member.name,
    }),
    createMember({
      id: 3,
      userId: users[2].id,
      role: groupRoles.member.name,
    }),
    createMember({
      id: 4,
      userId: users[3].id,
      role: groupRoles.member.name,
    }),
  ];

  beforeEach(() => {
    betRepository.findSessionById.mockResolvedValue(mockSession);
  });

  it("returns the standings on the first matchday.", async () => {
    const currentRound = { round: 1 };

    //all group members have 0 points and 0 correct bets because the first matchday is still in progress.
    const dbStandings = [
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[1].id,
        username: users[1].username,
      }),
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[0].id,
        username: users[0].username,
      }),
    ];

    const expectedResult = [
      {
        user: {
          id: users[0].id,
          name: users[0].username,
          groupAdmin: true,
        },
        points: dbStandings[1].points,
        correctBets: dbStandings[1].correct_bets,
        position: 1,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
      {
        user: {
          id: users[1].id,
          name: users[1].username,
          groupAdmin: false,
        },
        points: dbStandings[0].points,
        correctBets: dbStandings[0].correct_bets,
        position: 2,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
    ];

    betRepository.findStandings.mockResolvedValue(dbStandings);
    groupRepository.findMembersByGroup.mockResolvedValue(groupMembers);
    sportRepository.findCurrentRound.mockResolvedValue(currentRound);

    await expect(
      betService.getStandings(bettingSessionId, groupId),
    ).resolves.toEqual(expectedResult);

    expect(betRepository.findStandings).toHaveBeenCalledWith(bettingSessionId);
    expect(groupRepository.findMembersByGroup).toHaveBeenCalledWith(groupId);
    expect(betRepository.findSessionById).toHaveBeenCalledWith(
      bettingSessionId,
    );
    expect(sportRepository.findCurrentRound).toHaveBeenCalledWith(
      mockSession.season_id,
    );
  });

  it("returns the standings on the second matchday while no bets for the first matchday exist.", async () => {
    const currentRound = { round: 2 };

    //all group members have 0 points and 0 correct bets because no bets were submitted on the first matchday.
    const dbStandings = [
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[1].id,
        username: users[1].username,
      }),
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[0].id,
        username: users[0].username,
      }),
    ];

    //empty arrays because no bets were submitted on the first matchday
    const calcLastMatchdayPoints = [];

    const lastMatchdayCorrectBets = [];

    const expectedResult = [
      {
        user: {
          id: users[0].id,
          name: users[0].username,
          groupAdmin: true,
        },
        points: dbStandings[1].points,
        correctBets: dbStandings[1].correct_bets,
        position: 1,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
      {
        user: {
          id: users[1].id,
          name: users[1].username,
          groupAdmin: false,
        },
        points: dbStandings[0].points,
        correctBets: dbStandings[0].correct_bets,
        position: 2,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
    ];

    betRepository.findStandings.mockResolvedValue(dbStandings);
    groupRepository.findMembersByGroup.mockResolvedValue(groupMembers);
    sportRepository.findCurrentRound.mockResolvedValue(currentRound);
    betRepository.calcPoints.mockResolvedValue(calcLastMatchdayPoints);
    betRepository.countCorrectBets.mockResolvedValue(lastMatchdayCorrectBets);

    await expect(
      betService.getStandings(bettingSessionId, groupId),
    ).resolves.toEqual(expectedResult);

    expect(betRepository.calcPoints).toHaveBeenCalledWith({
      matchday: currentRound.round - 1,
      bettingSessionId,
    });
    expect(betRepository.countCorrectBets).toHaveBeenCalledWith({
      matchday: currentRound.round - 1,
      bettingSessionId,
    });
  });

  it("returns the standings on the second matchday while some users have submitted bets on the first matchday.", async () => {
    const currentRound = { round: 2 };

    const dbStandings = [
      createStanding({
        points: 10,
        correctBets: 1,
        userId: users[1].id,
        username: users[1].username,
      }),
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[0].id,
        username: users[0].username,
      }),
      createStanding({
        points: 10,
        correctBets: 2,
        userId: users[2].id,
        username: users[2].username,
      }),
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[3].id,
        username: users[3].username,
      }),
    ];

    //first user has submitted bets, but got no points.
    const calcLastMatchdayPoints = [
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[0].id,
        points: 0,
      }),
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[1].id,
        points: 10,
      }),
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[2].id,
        points: 10,
      }),
    ];

    const lastMatchdayCorrectBets = [
      createCountCorrectBets({
        sessionId: bettingSessionId,
        userId: users[1].id,
        correctBets: 1,
      }),
      createCountCorrectBets({
        sessionId: bettingSessionId,
        userId: users[2].id,
        correctBets: 2,
      }),
    ];

    const expectedResult = [
      {
        user: {
          id: users[2].id,
          name: users[2].username,
          groupAdmin: false,
        },
        points: dbStandings[2].points,
        correctBets: dbStandings[2].correct_bets,
        position: 1,
        positionChange: 2,
        lastMatchdayPoints: 10,
        lastMatchdayCorrectBets: 2,
      },
      {
        user: {
          id: users[1].id,
          name: users[1].username,
          groupAdmin: false,
        },
        points: dbStandings[0].points,
        correctBets: dbStandings[0].correct_bets,
        position: 2,
        positionChange: 0,
        lastMatchdayPoints: 10,
        lastMatchdayCorrectBets: 1,
      },
      {
        user: {
          id: users[0].id,
          name: users[0].username,
          groupAdmin: true,
        },
        points: dbStandings[1].points,
        correctBets: dbStandings[1].correct_bets,
        position: 3,
        positionChange: -2,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
      {
        user: {
          id: users[3].id,
          name: users[3].username,
          groupAdmin: false,
        },
        points: dbStandings[3].points,
        correctBets: dbStandings[3].correct_bets,
        position: 4,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
    ];

    betRepository.findStandings.mockResolvedValue(dbStandings);
    groupRepository.findMembersByGroup.mockResolvedValue(groupMembers);
    sportRepository.findCurrentRound.mockResolvedValue(currentRound);
    betRepository.calcPoints.mockResolvedValue(calcLastMatchdayPoints);
    betRepository.countCorrectBets.mockResolvedValue(lastMatchdayCorrectBets);

    await expect(
      betService.getStandings(bettingSessionId, groupId),
    ).resolves.toEqual(expectedResult);
  });

  it("returns the standings on the third matchday.", async () => {
    const currentRound = { round: 3 };

    const dbStandings = [
      createStanding({
        points: 20,
        correctBets: 3,
        userId: users[1].id,
        username: users[1].username,
      }),
      createStanding({
        points: 21,
        correctBets: 0,
        userId: users[0].id,
        username: users[0].username,
      }),
      createStanding({
        points: 16,
        correctBets: 2,
        userId: users[2].id,
        username: users[2].username,
      }),
      createStanding({
        points: 0,
        correctBets: 0,
        userId: users[3].id,
        username: users[3].username,
      }),
    ];

    const calcLastMatchdayPoints = [
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[0].id,
        points: 8,
      }),
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[1].id,
        points: 4,
      }),
      createCalcPoints({
        sessionId: bettingSessionId,
        userId: users[2].id,
        points: 2,
      }),
    ];

    const lastMatchdayCorrectBets = [
      createCountCorrectBets({
        sessionId: bettingSessionId,
        userId: users[1].id,
        correctBets: 1,
      }),
    ];

    const expectedResult = [
      {
        user: {
          id: users[0].id,
          name: users[0].username,
          groupAdmin: true,
        },
        points: dbStandings[1].points,
        correctBets: dbStandings[1].correct_bets,
        position: 1,
        positionChange: 2,
        lastMatchdayPoints: 8,
        lastMatchdayCorrectBets: 0,
      },
      {
        user: {
          id: users[1].id,
          name: users[1].username,
          groupAdmin: false,
        },
        points: dbStandings[0].points,
        correctBets: dbStandings[0].correct_bets,
        position: 2,
        positionChange: -1,
        lastMatchdayPoints: 4,
        lastMatchdayCorrectBets: 1,
      },
      {
        user: {
          id: users[2].id,
          name: users[2].username,
          groupAdmin: false,
        },
        points: dbStandings[2].points,
        correctBets: dbStandings[2].correct_bets,
        position: 3,
        positionChange: -1,
        lastMatchdayPoints: 2,
        lastMatchdayCorrectBets: 0,
      },
      {
        user: {
          id: users[3].id,
          name: users[3].username,
          groupAdmin: false,
        },
        points: dbStandings[3].points,
        correctBets: dbStandings[3].correct_bets,
        position: 4,
        positionChange: 0,
        lastMatchdayPoints: 0,
        lastMatchdayCorrectBets: 0,
      },
    ];

    betRepository.findStandings.mockResolvedValue(dbStandings);
    groupRepository.findMembersByGroup.mockResolvedValue(groupMembers);
    sportRepository.findCurrentRound.mockResolvedValue(currentRound);
    betRepository.calcPoints.mockResolvedValue(calcLastMatchdayPoints);
    betRepository.countCorrectBets.mockResolvedValue(lastMatchdayCorrectBets);

    await expect(
      betService.getStandings(bettingSessionId, groupId),
    ).resolves.toEqual(expectedResult);
  });
});
