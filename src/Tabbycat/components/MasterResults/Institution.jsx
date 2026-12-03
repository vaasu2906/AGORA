import React from "react";
import { useLocation } from "react-router-dom";
import InstitutionsView from "../shared/InstitutionsView";

const Institutions = ({ defaultTournament = null, headerType = null }) => {
  const { pathname } = useLocation();
  const isMasters =
    defaultTournament === "masters" ||
    pathname.toLowerCase().includes("masterresults");

  return (
    <InstitutionsView
      defaultTournament={defaultTournament || (isMasters ? "masters" : "open")}
      headerType={headerType || (isMasters ? "masters" : "tournament")}
    />
  );
};

export default Institutions;
