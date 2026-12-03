import React from "react";
import TeamTabView from "./shared/TeamTabView";

const EFLTeamTab = () => (
  <TeamTabView
    tournament="open"
    category="efl"
    title="EFL Team Tab"
    emoji="🗣️"
    activeTab="EFL Teams"
    headerType="tournament"
  />
);

export default EFLTeamTab;
