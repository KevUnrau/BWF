import GroupTableRow from "./GroupTableRow";
import { useFetchData } from "../hooks/useFetchData";
import LoadingState from "./LoadingState";
import MatchdayWinnerIcon from "./MatchdayWinnerIcon";
import GroupAdminIcon from "./GroupAdminIcon";

function GroupTable({ sessionId, groupId }) {
  const {
    data: standings,
    loading,
    error,
  } = useFetchData(
    sessionId && groupId
      ? `/sessions/${sessionId}/standings?groupId=${groupId}`
      : null,
  );

  if (!sessionId) {
    return <p>Please select a betting session to view standings.</p>;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <p className="error">Failed to fetch standings.</p>;
  }

  if (!standings || standings.length === 0) {
    return <p>No standings available.</p>;
  }

  //calc max last matchday points
  const maxMatchdayPoints = standings.reduce((prev, current) => {
    if (prev.lastMatchdayPoints > current.lastMatchdayPoints) {
      return prev;
    }
    return current;
  });

  //find last matchday winners
  const matchdayWinnerUsers = standings
    .filter((standing) => {
      return (
        standing.lastMatchdayPoints === maxMatchdayPoints.lastMatchdayPoints &&
        standing.lastMatchdayPoints > 0
      );
    })
    .map((matchdayWinner) => {
      return matchdayWinner.user.id;
    });

  const tableRows = standings
    .sort((a, b) => {
      return a.position - b.position;
    })
    .map((standing) => {
      return (
        <GroupTableRow
          standing={standing}
          key={standing.user.name}
          matchdayWinner={matchdayWinnerUsers.includes(standing.user.id)}
        ></GroupTableRow>
      );
    });

  return (
    <>
      <table>
        <thead>
          <tr>
            <th>
              <span className="sm:hidden">Pos</span>
              <span className="hidden sm:inline">Position</span>
            </th>
            <th>User</th>
            <th>
              <span className="hidden sm:inline">Last</span> Matchday
            </th>
            <th className="hidden sm:table-cell">Correct Bets</th>
            <th>Points</th>
          </tr>
        </thead>
        <tbody>{tableRows}</tbody>
      </table>
      <div className="mt-3 text-sm flex flex-col gap-1.5">
        <div>
          <GroupAdminIcon />: Group Admin(s)
        </div>
        <div>
          <MatchdayWinnerIcon />: Matchday Winner(s)
        </div>
      </div>
    </>
  );
}

export default GroupTable;
