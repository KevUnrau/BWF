import { useState } from "react";
import CompetitionSelection from "./CompetitionSelection";
import SeasonSelection from "./SeasonSelection";
import Button from "./Button";
import { useApi } from "../api/client";
import { useToast } from "../context/ToastContext";
import FieldGroup from "./FieldGroup";
import Form from "./Form";

function AddSession({ groupId }) {
  const [name, setName] = useState("");
  const [competition, setCompetition] = useState("");
  const [season, setSeason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { apiFetch } = useApi();
  const { toast } = useToast();

  function handleCompetitionSelection(competition) {
    setSeason("");
    setCompetition(competition);
  }

  function handleSeasonSelection(season) {
    setSeason(season);
  }

  async function handleSubmit(event) {
    try {
      event.preventDefault();
      setIsSubmitting(true);
      if (!name) {
        toast.error("Please choose a session name.");
        return;
      }
      if (!competition) {
        toast.error("Please select a competition.");
        return;
      }
      if (!season) {
        toast.error("Please select a season.");
        return;
      }

      const body = {
        groupId,
        competition: Number(competition),
        season: Number(season),
        name,
      };
      await apiFetch("/sessions", {
        method: "POST",
        body: JSON.stringify(body),
      });
      toast.success("Session created.");
      setName("");
      setSeason("");
      setCompetition("");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Form
      title="Add Session"
      description="Create a new betting session for this group."
      onSubmit={handleSubmit}
    >
      <FieldGroup
        id="session-name"
        title="Session name"
        description="Choose the sessions name."
      >
        <input
          id="session-name"
          type="text"
          min={2}
          max={30}
          required
          onChange={(event) => {
            setName(event.target.value);
          }}
          value={name}
          placeholder="Enter session name"
        ></input>
      </FieldGroup>

      <FieldGroup
        title="Competition"
        description="Choose a competition for this betting session."
      >
        <CompetitionSelection
          id="competition"
          includeLabel={false}
          changeHandler={handleCompetitionSelection}
          selectedCompetition={competition}
        ></CompetitionSelection>
      </FieldGroup>

      <FieldGroup
        title="Season"
        description="Choose the competitions season for this betting session."
      >
        <SeasonSelection
          id="season"
          includeLabel={false}
          changeHandler={handleSeasonSelection}
          selectedCompetition={competition}
          selectedSeason={season}
        ></SeasonSelection>
      </FieldGroup>

      <Button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Creating..." : "Create"}
      </Button>
    </Form>
  );
}

export default AddSession;
