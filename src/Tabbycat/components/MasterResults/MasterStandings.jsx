import React from "react";
import TeamTabView from "../shared/TeamTabView";

const MasterStandings = () => (
  <TeamTabView
    tournament="masters"
    category="standings"
    title="Masters Team Standings"
    emoji="🏆"
    activeTab="Standings"
    headerType="masters"
  />
);

export default MasterStandings;
