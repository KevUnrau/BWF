import { Outlet, useParams, Link } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import GroupSelection from "../components/GroupSelection.jsx";
import SessionSelection from "../components/SessionSelection.jsx";
import { Settings, SquarePlus } from "lucide-react";
import FieldGroup from "../components/FieldGroup.jsx";

function GroupLayout() {
  const { user } = useAuth();
  const { groupId, sessionId } = useParams();

  if (!user) {
    return <p>Please sign in to view your groups.</p>;
  }

  return (
    <>
      <section id="groups" className="max-w-md mb-4">
        <h2>
          Groups{" "}
          {groupId ? (
            <Link className="surface-link" to={`/group/${groupId}/settings`}>
              <Settings size={30} className="inline"></Settings>
            </Link>
          ) : (
            <Link className="surface-link" to={"create"}>
              <SquarePlus size={30} className="inline"></SquarePlus>
            </Link>
          )}
        </h2>
        <FieldGroup
          title="Group"
          description="Select one of your groups."
          variant="independent"
        >
          <GroupSelection
            id="select-group"
            selectedGroup={groupId}
          ></GroupSelection>
        </FieldGroup>

        <FieldGroup
          title="Session"
          description="Select one of the groups betting sessions."
          variant="independent"
        >
          <SessionSelection
            id="select-session"
            selectedGroup={groupId}
            selectedSession={sessionId}
          ></SessionSelection>
        </FieldGroup>
      </section>
      <Outlet></Outlet>
    </>
  );
}

export default GroupLayout;
