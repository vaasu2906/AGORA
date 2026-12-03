import React from "react";
import MotionsView from "./shared/MotionsView";

export const MotionStatisticsView = ({ headerType = "tournament" }) => (
  <MotionsView
    tournament={headerType === "masters" ? "masters" : "open"}
    headerType={headerType}
  />
);

const MotionsTab = () => <MotionsView tournament="open" headerType="tournament" />;

export default MotionsTab;
