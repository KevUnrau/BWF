import Button from "./Button";
import { useState } from "react";
import { useApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import { useNavigate } from "react-router";
import Form from "./Form";
import FieldGroup from "./FieldGroup";

function AddGroup() {
  const [groupName, setGroupName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { apiFetch } = useApi();
  const navigate = useNavigate();
  const { toast } = useToast();

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      const body = { groupName };
      const group = await apiFetch(`/groups`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      navigate(`/group/${group.id}/settings`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }
  return (
    <Form onSubmit={handleSubmit}>
      <FieldGroup
        id="addGroup"
        title="Create Group"
        description="Create a new betting group."
      >
        <input
          type="text"
          id="addGroup"
          onChange={(event) => {
            setGroupName(event.target.value);
          }}
          value={groupName}
          min={4}
          max={50}
          placeholder="Enter group name"
        ></input>
      </FieldGroup>

      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creating..." : "Create"}
      </Button>
    </Form>
  );
}

export default AddGroup;
