import React from "react";
import { useParams } from "react-router-dom";
import BreakView from "./shared/BreakView";

const TabbycatBreakView = () => {
  const { category = "open" } = useParams();
  return (
    <BreakView
      tournament="open"
      category={category}
      headerType="tournament"
      activeTab="Break"
    />
  );
};

export default TabbycatBreakView;
