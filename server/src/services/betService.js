import prisma from "../prisma/client.js";
import * as sportRepository from "../repositories/sportRepository.js";
import * as betRepository from "../repositories/betRepository.js";
import * as groupRepository from "../repositories/groupRepository.js";
import { ConflictError, NotFoundError } from "../errors/AppError.js";

export function evaluateBet(
  matchHomeGoals,
  matchAwayGoals,
  betHomeGoals,
  betAwayGoals,
) {
  if (matchHomeGoals === betHomeGoals && matchAwayGoals === betAwayGoals) {
    return { points: 3, predictionAccuracy: "exact" };
  }
  if (
    (matchHomeGoals > matchAwayGoals && betHomeGoals > betAwayGoals) ||
    (matchHomeGoals < matchAwayGoals && betHomeGoals < betAwayGoals) ||
    (matchHomeGoals === matchAwayGoals && betHomeGoals === betAwayGoals)
  ) {
    return { points: 1, predictionAccuracy: "result" };
  }
  return { points: 0, predictionAccuracy: "incorrect" };
}

export const sortStandings = (a, b) => {
  //sort by points
  if (a.points !== b.points) {
    return b.points - a.points;
  }

  //if points equal, sort by number of correct bets
  if (a.correctBets !== b.correctBets) {
    return b.correctBets - a.correctBets;
  }

  //if number of correct bets equal, sort by username
  if (a.user.name > b.user.name) {
    return 1;
  } else if (a.user.name < b.user.name) {
    return -1;
  } else {
    return 0;
  }
};

export async function closeMatchday(body, recalculate) {
  const status = await sportRepository.findMatchdayStatus(
    body.competition,
    body.season,
    body.matchday.round,
  );

  if (!status) {
    throw new NotFoundError("Matchday not found.");
  }

  if (!recalculate && status.match_status.name !== "in progress") {
    throw new ConflictError(
      "You can't close a matchday that is not in progress.",
    );
  }

  if (recalculate && status.match_status.name !== "closed") {
    throw new Error("You can't recalculate a matchday that is not closed.");
  }

  const predictionAccuracies = await betRepository.findPredictionAccuracies();

  return prisma.$transaction(async (tx) => {
    for (const match of body.matches) {
      await sportRepository.updateMatch({
        matchId: match.id,
        homeGoals: match.homeGoals,
        awayGoals: match.awayGoals,
        db: tx,
      });
      const bets = await betRepository.findBetsByMatch(match.id, tx);
      for (const bet of bets) {
        const { points, predictionAccuracy } = evaluateBet(
          match.homeGoals,
          match.awayGoals,
          bet.home_goals,
          bet.away_goals,
        );

        const { id: predictionAccuracyId } = predictionAccuracies.find(
          (predAcc) => {
            return predAcc.name === predictionAccuracy;
          },
        );

        await betRepository.updateBet(bet.id, points, predictionAccuracyId, tx);
      }
    }
    const standings = await betRepository.calcPoints({ db: tx });
    const correctBetsCounts = await betRepository.countCorrectBets({ db: tx });

    // When calculating standings, users who only have bets for the
    // open matchdays may have a null sum because no points
    // have been awarded yet. Default to 0.
    const cleanedStandings = standings.map((standing) => ({
      ...standing,
      _sum: { points: standing._sum.points ?? 0 },
    }));

    for (const standing of cleanedStandings) {
      //default to 0 if user has no correct bets
      const correctBetsCount =
        correctBetsCounts.find((correctBetsCount) => {
          return (
            correctBetsCount.betting_session_id ===
              standing.betting_session_id &&
            correctBetsCount.user_id === standing.user_id
          );
        })?._count.id ?? 0;

      await betRepository.updateStanding(
        standing.betting_session_id,
        standing.user_id,
        standing._sum.points,
        correctBetsCount,
        tx,
      );
    }
    if (!recalculate) {
      await sportRepository.updateMatchdayStatus({
        status: 2,
        matchday: body.matchday.round,
        competitionId: body.competition,
        seasonId: body.season,
        db: tx,
      });
      await sportRepository.updateMatchdayStatus({
        status: 3,
        matchday: body.matchday.round + 1,
        competitionId: body.competition,
        seasonId: body.season,
        db: tx,
      });
    }
  });
}

export async function createSession(body) {
  const session = await betRepository.findSessionByName(
    body.groupId,
    body.name,
  );

  if (session) {
    throw new ConflictError(
      "Session name already in use. Please choose a different one.",
    );
  }

  return prisma.$transaction(async (tx) => {
    const session = await betRepository.createSession(body, tx);
    const members = await groupRepository.findMembersByGroup(body.groupId, tx);
    const users = members.map((member) => {
      return { id: member.user_id };
    });
    await betRepository.createStandings(session.id, users, tx);
  });
}

export async function deleteSession(groupId, sessionName) {
  const session = await betRepository.findSessionByName(groupId, sessionName);

  if (!session) {
    throw new NotFoundError("Session does not exist.");
  }

  return betRepository.deleteSession(groupId, sessionName);
}

export async function putBets(body) {
  const session = body.session;
  const { competition_id: competitionId, season_id: seasonId } =
    await betRepository.findSessionById(session);

  const { match_status: matchdayStatus } =
    await sportRepository.findMatchdayStatus(
      competitionId,
      seasonId,
      body.round,
    );

  if (matchdayStatus.name === "closed") {
    throw new ConflictError("Matchday is already closed.");
  }

  const matches = await sportRepository.findMatches({
    competitionId,
    seasonId,
    round: body.round,
  });

  const { kickoff_at: minKickOff } = matches.reduce((accumulator, current) => {
    if (accumulator.kickoff_at < current.kickoff_at) {
      return accumulator;
    }
    return current;
  });

  if (minKickOff < new Date()) {
    throw new ConflictError("Matchday has already started.");
  }

  return betRepository.upsertBets(body);
}

export async function getStandings(bettingSessionId, groupId) {
  const dbStandings = await betRepository.findStandings(bettingSessionId);

  const standings = dbStandings.map((standing) => {
    return {
      user: {
        id: standing.users.id,
        name: standing.users.username,
      },
      points: standing.points,
      correctBets: standing.correct_bets,
    };
  });

  //look up group members for group admin information
  const groupMembers = await groupRepository.findMembersByGroup(groupId);

  const groupAdminIds = groupMembers
    .filter((groupMember) => {
      return groupMember.member_roles.name === "admin";
    })
    .map((groupAdmin) => {
      return groupAdmin.user_id;
    });

  //add groupAdmin info to standings
  for (const standing of standings) {
    if (groupAdminIds.includes(standing.user.id)) {
      standing.user.groupAdmin = true;
    } else {
      standing.user.groupAdmin = false;
    }
  }

  //sort standings
  standings.sort(sortStandings);

  //add position to standings
  for (let index = 0; index < standings.length; index++) {
    standings[index].position = index + 1;
  }

  const session = await betRepository.findSessionById(bettingSessionId);
  const { round } = await sportRepository.findCurrentRound(session.season_id);

  //handle first matchday
  if (round === 1) {
    for (const standing of standings) {
      standing.lastMatchdayPoints = 0;
      standing.lastMatchdayCorrectBets = 0;
      standing.positionChange = 0;
    }
    return standings;
  }

  //handle matchdays with previous matchdays
  if (round > 1) {
    const lastMatchday = round - 1;
    const lastMatchdayPoints = await betRepository.calcPoints({
      matchday: lastMatchday,
      bettingSessionId,
    });
    const lastMatchdayCorrectBets = await betRepository.countCorrectBets({
      matchday: lastMatchday,
      bettingSessionId,
    });

    for (const standing of standings) {
      const usersLastMatchdayPoints = lastMatchdayPoints.find(
        (lastMatchdayPoints) => {
          return lastMatchdayPoints.user_id === standing.user.id;
        },
      );
      const usersLastMatchdayCorrectBets = lastMatchdayCorrectBets.find(
        (lastMatchdayCorrectBets) => {
          return lastMatchdayCorrectBets.user_id === standing.user.id;
        },
      );

      //add last matchday points to standings
      standing.lastMatchdayPoints = usersLastMatchdayPoints
        ? usersLastMatchdayPoints._sum.points
        : 0;
      //add last matchday correct bets to standings
      standing.lastMatchdayCorrectBets = usersLastMatchdayCorrectBets
        ? usersLastMatchdayCorrectBets._count.id
        : 0;
    }

    //calculate last matchday standings to compare position changes
    const lastMatchdayStandings = standings.map((standing) => {
      const lastMatchdayStanding = { user: standing.user };
      lastMatchdayStanding.points =
        standing.points - standing.lastMatchdayPoints;
      lastMatchdayStanding.correctBets =
        standing.correctBets - standing.lastMatchdayCorrectBets;
      return lastMatchdayStanding;
    });

    //sort last matchday standings
    lastMatchdayStandings.sort(sortStandings);

    //add position to last matchday standings
    for (let index = 0; index < lastMatchdayStandings.length; index++) {
      lastMatchdayStandings[index].position = index + 1;
    }

    //add position change to standings
    for (const standing of standings) {
      const positionDiff =
        lastMatchdayStandings.find((lastMatchdayStanding) => {
          return lastMatchdayStanding.user.id === standing.user.id;
        }).position - standing.position;
      standing.positionChange = positionDiff;
    }
  }

  return standings;
}
