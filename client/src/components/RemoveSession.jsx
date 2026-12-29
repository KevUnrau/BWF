import Button from "./Button";
import { useState } from "react";
import { useApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import Form from "./Form";
import FieldGroup from "./FieldGroup";

function RemoveSession({ groupId }) {
  const [session, setSession] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { apiFetch } = useApi();
  const { toast } = useToast();

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      await apiFetch(`/sessions?groupId=${groupId}&session=${session}`, {
        method: "DELETE",
      });
      toast.success(`${session} deleted.`);
      setSession("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <Form onSubmit={handleSubmit}>
      <FieldGroup
        id="removeSession"
        title="Delete Session"
        description="Delete a betting session from this group. This also deletes all related bets and standings for this betting session."
      >
        <input
          type="text"
          id="removeSession"
          onChange={(event) => {
            setSession(event.target.value);
          }}
          value={session}
          min={2}
          max={30}
          placeholder="Enter session name"
        ></input>
      </FieldGroup>

      <Button disabled={isSubmitting} type="submit" variant="danger">
        {isSubmitting ? "Deleting..." : "Delete"}
      </Button>
    </Form>
  );
}

export default RemoveSession;
