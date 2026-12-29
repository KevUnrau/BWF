import GroupTable from "../components/GroupTable";
import { useParams } from "react-router";

function GroupStandings() {
  const { groupId, sessionId } = useParams();
  return (
    <>
      <h3>Standings</h3>
      <GroupTable sessionId={sessionId} groupId={groupId}></GroupTable>
    </>
  );
}

export default GroupStandings;
