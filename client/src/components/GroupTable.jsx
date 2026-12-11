import GroupTableRow from "./GroupTableRow";
import { useFetchData } from "../hooks/useFetchData";
import LoadingState from "./LoadingState";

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

  const tableRows = standings
    .sort((a, b) => {
      if (a.points > b.points) {
        return -1;
      } else if (a.points < b.points) {
        return 1;
      } else {
        return 0;
      }
    })
    .map((standing, index) => {
      return (
        <GroupTableRow
          standing={standing}
          key={standing.users.username}
          position={index + 1}
        ></GroupTableRow>
      );
    });

  return (
    <table>
      <thead>
        <tr>
          <th>Position</th>
          <th>Username</th>
          <th>Total Points</th>
        </tr>
      </thead>
      <tbody>{tableRows}</tbody>
    </table>
  );
}

export default GroupTable;
