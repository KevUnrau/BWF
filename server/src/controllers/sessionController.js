import * as sportService from "../services/sportService.js";
import * as betRepository from "../repositories/betRepository.js";
import * as betService from "../services/betService.js";
import { httpStatus } from "../constants/httpStatus.js";

export const getMatchdays = async (req, res, next) => {
  const sessionId = Number(req.params.id);
  let status;
  if (req.query.status === "open") {
    status = [1, 3];
  } else {
    status = [2];
  }
  try {
    const matchdays = await sportService.getRoundsBySession({
      sessionId,
      status,
    });
    res.send(matchdays);
  } catch (error) {
    next(error);
  }
};

export const getMatches = async (req, res, next) => {
  const sessionId = Number(req.params.id);
  const round = Number(req.query.round);
  try {
    const matches = await sportService.getMatchesBySession({
      sessionId,
      round,
    });
    res.send(matches);
  } catch (error) {
    next(error);
  }
};

export const getBets = async (req, res, next) => {
  const sessionId = Number(req.params.id);
  const round = Number(req.query.round);
  const userId = req.user;
  const includeMatches = false;
  try {
    const bets = await betRepository.findBets({
      userId,
      sessionId,
      round,
      includeMatches,
    });
    res.send(bets);
  } catch (error) {
    next(error);
  }
};

export const getStandings = async (req, res, next) => {
  const bettingSessionId = Number(req.params.id);
  const groupId = Number(req.query.groupId);
  try {
    const standings = await betService.getStandings(bettingSessionId, groupId);
    res.send(standings);
  } catch (error) {
    next(error);
  }
};

export const postSession = async (req, res, next) => {
  const body = req.body;
  try {
    await betService.createSession(body);
    res.status(httpStatus.created).send(body);
  } catch (error) {
    next(error);
  }
};

export const deleteSession = async (req, res, next) => {
  const groupId = Number(req.query.groupId);
  const name = req.query.session;
  try {
    await betService.deleteSession(groupId, name);
    res.sendStatus(httpStatus.noContent);
  } catch (error) {
    next(error);
  }
};
