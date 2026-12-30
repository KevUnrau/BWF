import AddMember from "../components/AddMember";
import RemoveMember from "../components/RemoveMember";
import AddSession from "../components/AddSession";
import RemoveSession from "../components/RemoveSession";
import Button from "../components/Button";
import ActionCard from "../components/ActionCard";
import { useApi } from "../api/client";
import { useParams } from "react-router";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";
import { useFetchData } from "../hooks/useFetchData";
import { useToast } from "../context/ToastContext";
import { useRef, useState } from "react";
import LoadingState from "../components/LoadingState";
import Dialog from "../components/Dialog";

function GroupSettings() {
  const { groupId } = useParams();
  const leaveDialogRef = useRef(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteDialogRef = useRef(null);
  const { user } = useAuth();
  const { apiFetch } = useApi();
  const { toast } = useToast();
  const navigate = useNavigate();
  const {
    data: role,
    loading,
    error,
  } = useFetchData(user && groupId ? `/groups/${groupId}/userrole` : null);

  async function handleDelete() {
    try {
      setIsDeleting(true);
      await apiFetch(`/groups/${groupId}`, { method: "DELETE" });
      deleteDialogRef.current.close();
      navigate("/group");
    } catch (error) {
      deleteDialogRef.current.close();
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleLeave() {
    try {
      setIsLeaving(true);
      await apiFetch(`/groups/${groupId}/leave`, { method: "DELETE" });
      leaveDialogRef.current.close();
      navigate("/group");
    } catch (error) {
      leaveDialogRef.current.close();
      toast.error(error.message);
    } finally {
      setIsLeaving(false);
    }
  }

  if (!user) {
    return <p>Please sign in to view group settings.</p>;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <p className="error">Failed to fetch group member role.</p>;
  }

  if (!role) {
    return <p>User role not found.</p>;
  }

  const leaveGroup = (
    <>
      <ActionCard
        title="Leave Group"
        description="Leaving the group will also delete your standings and bets for this groups sessions."
      >
        <Button
          onClick={() => {
            leaveDialogRef.current.showModal();
          }}
          variant="danger"
          disabled={isLeaving}
        >
          {isLeaving ? "Leaving..." : "Leave"}
        </Button>
      </ActionCard>

      <Dialog
        ref={leaveDialogRef}
        title="Leave Group"
        description="Do you really want to leave the group?"
        onCancel={() => {
          leaveDialogRef.current.close();
        }}
        onContinue={handleLeave}
      ></Dialog>
    </>
  );

  if (role.name === "admin") {
    return (
      <>
        <h2>Members</h2>
        <AddMember groupId={Number(groupId)}></AddMember>
        <RemoveMember groupId={Number(groupId)}></RemoveMember>
        <h2>Sessions</h2>
        <AddSession groupId={Number(groupId)}></AddSession>
        <RemoveSession groupId={Number(groupId)}></RemoveSession>
        <h2>General</h2>

        {leaveGroup}

        <ActionCard
          title="Delete Group"
          description="Deleting the group will also delete all the related standings and bets."
        >
          <Button
            onClick={() => {
              deleteDialogRef.current.showModal();
            }}
            variant="danger"
            disabled={isDeleting}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </ActionCard>

        <Dialog
          ref={deleteDialogRef}
          title="Delete Group"
          description="Do you really want to delete the group?"
          onCancel={() => {
            deleteDialogRef.current.close();
          }}
          onContinue={handleDelete}
        ></Dialog>
      </>
    );
  }

  return (
    <>
      <h2>General</h2>
      {leaveGroup}
    </>
  );
}

export default GroupSettings;
