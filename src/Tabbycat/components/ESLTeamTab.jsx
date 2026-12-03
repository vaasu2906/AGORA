import React from "react";
import TeamTabView from "./shared/TeamTabView";

const ESLTeamTab = () => (
  <TeamTabView
    tournament="open"
    category="esl"
    title="ESL Team Tab"
    emoji="🌍"
    activeTab="ESL Teams"
    headerType="tournament"
  />
);

export default ESLTeamTab;
