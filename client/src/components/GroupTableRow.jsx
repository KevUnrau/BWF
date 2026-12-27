import TablePosition from "./TablePosition";
import MatchdayWinnerIcon from "./MatchdayWinnerIcon";
import GroupAdminIcon from "./GroupAdminIcon";

function GroupTableRow({ standing, matchdayWinner = false }) {
  return (
    <tr>
      <td className="number">
        <TablePosition
          position={standing.position}
          positionChange={standing.positionChange}
        ></TablePosition>
      </td>
      <td className="text">
        {standing.user.name}{" "}
        {standing.user.groupAdmin ? <GroupAdminIcon /> : undefined}
      </td>
      <td className="number">
        {standing.lastMatchdayPoints > 0
          ? "+ " + standing.lastMatchdayPoints
          : 0}{" "}
        {matchdayWinner ? <MatchdayWinnerIcon /> : undefined}
      </td>
      <td className="number hidden sm:table-cell">{standing.correctBets}</td>
      <td className="number">{standing.points}</td>
    </tr>
  );
}

export default GroupTableRow;
