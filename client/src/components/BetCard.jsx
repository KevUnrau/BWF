import Club from "./Club";

function BetCard({ match, bet }) {
  return (
    <>
      <div className="card">
        <div>
          <Club
            name={match.clubs_matches_home_idToclubs.name}
            shortName={match.clubs_matches_home_idToclubs.short_name}
            iconSrc={match.clubs_matches_home_idToclubs.logo_filename}
            iconPosition={"right"}
          ></Club>
          {match.home_goals} : {match.away_goals}
          <Club
            name={match.clubs_matches_away_idToclubs.name}
            shortName={match.clubs_matches_away_idToclubs.short_name}
            iconSrc={match.clubs_matches_away_idToclubs.logo_filename}
            iconPosition={"left"}
          ></Club>
        </div>
        <div>
          Bet: {bet.home_goals} : {bet.away_goals}
        </div>
        <div>Points: {bet.points}</div>
      </div>
    </>
  );
}

export default BetCard;
