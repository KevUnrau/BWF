import Button from "./Button";
import { useState } from "react";
import { useApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import Form from "./Form";
import FieldGroup from "./FieldGroup";

function RemoveMember({ groupId }) {
  const [member, setMember] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { apiFetch } = useApi();
  const { toast } = useToast();

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      await apiFetch(`/groups/${groupId}/members?member=${member}`, {
        method: "DELETE",
      });
      toast.success(`${member} removed.`);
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
        id="removeMember"
        title={"Remove Member"}
        description={
          "Remove a user from the group. This will also delete the users bets and standings for this group."
        }
      >
        <input
          type="text"
          id="removeMember"
          onChange={(event) => {
            setMember(event.target.value);
          }}
          value={member}
          min={4}
          max={30}
          placeholder="Enter username"
        ></input>
      </FieldGroup>

      <Button disabled={isSubmitting} type="submit" variant="danger">
        {isSubmitting ? "Removing..." : "Remove"}
      </Button>
    </Form>
  );
}

export default RemoveMember;
