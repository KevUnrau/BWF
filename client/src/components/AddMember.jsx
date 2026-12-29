import Button from "./Button";
import { useState } from "react";
import { useApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import Form from "./Form";
import FieldGroup from "./FieldGroup";

function AddMember({ groupId }) {
  const [member, setMember] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { apiFetch } = useApi();
  const { toast } = useToast();

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      const body = { invited: member, groupId };
      await apiFetch(`/invitations`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      toast.success(`${member} invited.`);
      setMember("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form onSubmit={handleSubmit}>
      <FieldGroup
        id="addMember"
        title="Add Member"
        description="Invite a user to the group."
      >
        <input
          type="text"
          id="addMember"
          onChange={(event) => {
            setMember(event.target.value);
          }}
          value={member}
          min={4}
          max={30}
          placeholder="Enter username"
        ></input>
      </FieldGroup>

      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Inviting..." : "Invite"}
      </Button>
    </Form>
  );
}

export default AddMember;
