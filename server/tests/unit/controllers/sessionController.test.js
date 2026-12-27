import { describe, it, expect, beforeEach } from "vitest";
import sportService from "../../mocks/services/sportService.js";
import betRepository from "../../mocks/repositories/betRepository.js";
import betService from "../../mocks/services/betService.js";
import { res, next } from "../../mocks/modules/express.js";
import {
  mockGetMatchdaysParams,
  mockGetMatchdaysQuery,
  mockGetMatchesParams,
  mockGetMatchesQuery,
  mockGetBetsParams,
  mockGetBetsQuery,
  mockGetStandingsParams,
  mockPostSessionBody,
  mockDeleteSessionQuery,
  mockGetStandingsQuery,
} from "../../fixtures/requests/session.js";
import {
  mockFindRounds,
  mockMatches,
} from "../../fixtures/repositories/sport.js";
import { createStanding } from "../../factories/repositories/bet.js";
import { mockFindBets } from "../../fixtures/repositories/bet.js";
import { mockUser } from "../../fixtures/repositories/auth.js";
import { httpStatus } from "../../../src/constants/httpStatus";
import * as sessionController from "../../../src/controllers/sessionController.js";

let req = {};

describe("getMatchdays", () => {
  beforeEach(() => {
    req = {};
    req.params = { ...mockGetMatchdaysParams };
    req.query = { ...mockGetMatchdaysQuery };
  });

  it("calls the error handler because the get rounds service failed.", async () => {
    sportService.getRoundsBySession.mockRejectedValue(new Error());

    await sessionController.getMatchdays(req, res, next);

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("finds the bet sessions open matchdays and sends them in the response body.", async () => {
    req.query.status = "open";

    sportService.getRoundsBySession.mockResolvedValue(
      mockFindRounds.slice(1, 2),
    );

    await sessionController.getMatchdays(req, res, next);

    expect(sportService.getRoundsBySession).toHaveBeenCalledWith({
      sessionId: Number(mockGetMatchdaysParams.id),
      status: [1, 3],
    });

    expect(res.send).toHaveBeenCalledWith(mockFindRounds.slice(1, 2));
  });

  it("finds the bet sessions closed matchdays and sends them in the response body.", async () => {
    req.query.status = "closed";

    sportService.getRoundsBySession.mockResolvedValue([mockFindRounds[0]]);

    await sessionController.getMatchdays(req, res, next);

    expect(sportService.getRoundsBySession).toHaveBeenCalledWith({
      sessionId: Number(mockGetMatchdaysParams.id),
      status: [2],
    });

    expect(res.send).toHaveBeenCalledWith([mockFindRounds[0]]);
  });
});

describe("getMatches", () => {
  beforeEach(() => {
    req = {};
    req.params = { ...mockGetMatchesParams };
    req.query = { ...mockGetMatchesQuery };
  });

  it("calls the error handler because the get matches service failed.", async () => {
    sportService.getMatchesBySession.mockRejectedValue(new Error());

    await sessionController.getMatches(req, res, next);

    expect(sportService.getMatchesBySession).toHaveBeenCalledWith({
      sessionId: Number(mockGetMatchesParams.id),
      round: Number(mockGetMatchesQuery.round),
    });

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("finds the bet sessions matches for a specified round and sends them in the response body.", async () => {
    sportService.getMatchesBySession.mockResolvedValue(mockMatches);

    await sessionController.getMatches(req, res, next);

    expect(res.send).toHaveBeenCalledWith(mockMatches);
  });
});

describe("getBets", () => {
  const includeMatches = false;

  beforeEach(() => {
    req = { user: mockUser.id };
    req.params = { ...mockGetBetsParams };
    req.query = { ...mockGetBetsQuery };
  });

  it("calls the error handler because the find bets query failed.", async () => {
    betRepository.findBets.mockRejectedValue(new Error());

    await sessionController.getBets(req, res, next);

    expect(betRepository.findBets).toHaveBeenCalledWith({
      userId: mockUser.id,
      sessionId: Number(mockGetBetsParams.id),
      round: Number(mockGetBetsQuery.round),
      includeMatches,
    });

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("finds the users bets for the specified bet session and round and sends them in the response body.", async () => {
    betRepository.findBets.mockResolvedValue(mockFindBets);

    await sessionController.getBets(req, res, next);

    expect(res.send).toHaveBeenCalledWith(mockFindBets);
  });
});

describe("getStandings", () => {
  beforeEach(() => {
    req = {};
    req.params = { ...mockGetStandingsParams };
    req.query = { ...mockGetStandingsQuery };
  });

  it("calls the error handler because the find standings query failed.", async () => {
    betService.getStandings.mockRejectedValue(new Error());

    await sessionController.getStandings(req, res, next);

    expect(betService.getStandings).toHaveBeenCalledWith(
      Number(mockGetStandingsParams.id),
      Number(mockGetStandingsQuery.groupId),
    );

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("finds the bet sessions standings and sends them in the response body.", async () => {
    const standings = [createStanding()];

    betService.getStandings.mockResolvedValue(standings);

    await sessionController.getStandings(req, res, next);

    expect(res.send).toHaveBeenCalledWith(standings);
  });
});

describe("postSession", () => {
  beforeEach(() => {
    req = {};
    req.body = { ...mockPostSessionBody };
  });

  it("calls the error handler because the create session service failed.", async () => {
    betService.createSession.mockRejectedValue(new Error());

    await sessionController.postSession(req, res, next);

    expect(betService.createSession).toHaveBeenCalledWith(mockPostSessionBody);

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("creates the bet session, returns success http code and sends the created session in the response body.", async () => {
    betService.createSession.mockResolvedValue();

    await sessionController.postSession(req, res, next);

    expect(res.status).toHaveBeenCalledWith(httpStatus.created);
    expect(res.send).toHaveBeenCalledWith(mockPostSessionBody);
  });
});

describe("deleteSession", () => {
  beforeEach(() => {
    req = {};
    req.query = { ...mockDeleteSessionQuery };
  });

  it("calls the error handler because the delete session service failed.", async () => {
    betService.deleteSession.mockRejectedValue(new Error());

    await sessionController.deleteSession(req, res, next);

    expect(betService.deleteSession).toHaveBeenCalledWith(
      Number(mockDeleteSessionQuery.groupId),
      mockDeleteSessionQuery.session,
    );

    expect(next).toHaveBeenCalledWith(new Error());
  });

  it("deletes the bet session and sends success http status code.", async () => {
    betService.deleteSession.mockResolvedValue();

    await sessionController.deleteSession(req, res, next);

    expect(res.sendStatus).toHaveBeenCalledWith(httpStatus.noContent);
  });
});
