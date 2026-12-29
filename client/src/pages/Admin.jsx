import CompetitionSelection from "../components/CompetitionSelection";
import SeasonSelection from "../components/SeasonSelection";
import AdminMatchdaySelection from "../components/AdminMatchdaySelection";
import AdminMatchdayForm from "../components/AdminMatchdayForm";
import FieldGroup from "../components/FieldGroup";
import { useState } from "react";

function Admin() {
  const [competition, setCompetition] = useState("");
  const [season, setSeason] = useState("");
  const [matchday, setMatchday] = useState("");

  function handleCompetitionSelection(competition) {
    setMatchday("");
    setSeason("");
    setCompetition(competition);
  }

  function handleSeasonSelection(season) {
    setMatchday("");
    setSeason(season);
  }

  function handleMatchdaySelection(matchday) {
    setMatchday(matchday);
  }

  return (
    <>
      <h2>Close Matchday</h2>
      <div className="max-w-md">
        <FieldGroup
          id="competition"
          title="Competition"
          description="Choose a competition."
          variant="independent"
        >
          <CompetitionSelection
            id="competition"
            selectedCompetition={competition}
            changeHandler={handleCompetitionSelection}
          ></CompetitionSelection>
        </FieldGroup>

        <FieldGroup
          id="season"
          title="Season"
          description="Choose the competitions season."
          variant="independent"
        >
          <SeasonSelection
            id="season"
            selectedCompetition={competition}
            selectedSeason={season}
            changeHandler={handleSeasonSelection}
          ></SeasonSelection>
        </FieldGroup>
      </div>

      {competition && season && (
        <>
          <h3>Matchday Results</h3>
          <AdminMatchdaySelection
            competition={competition}
            season={season}
            selectedMatchday={matchday}
            changeHandler={handleMatchdaySelection}
          ></AdminMatchdaySelection>
          <AdminMatchdayForm
            competition={competition}
            season={season}
            matchday={matchday}
          ></AdminMatchdayForm>
        </>
      )}
    </>
  );
}

export default Admin;
