import React from "react";
import RoundResultsView from "../Rounds/RoundResultsView";

const MasterGrandFinal = () => (
  <RoundResultsView
    tournament="masters"
    roundSeq={4}
    roundTitle="Grand Final"
    headerType="masters"
  />
);

export default MasterGrandFinal;
