import React from "react";
import { Routes, Route } from "react-router-dom";

import PublicHome from "./components/PublicHome";
import WUDCInternal from "./components/WUDCInternal";
import Motion2 from "./components/Motion2";
import TabbycatAdminDashboard from "./components/AdminDashboard";
import TabbycatBreakView from "./components/TabbycatBreakView";

import ResultsIndex from "./components/MasterResults/MasterR2";
import TeamTab from "./components/TeamTab";
import ESLTeamTab from "./components/ESLTeamTab";
import EFLTeamTab from "./components/EFLTeamTab";
import SpeakerTab from "./components/SpeakerTab";
import ESLSpeakerTab from "./components/English";
import EFLSpeakerTab from "./components/Foreign";
import MotionsTab from "./components/Motions";
import ParticipantsTab from "./components/Participants";
import WUDCMasters from "./components/WUDCMasters";

import MastersRound1 from "./components/MasterResults/Round1";
import MastersRound2 from "./components/MasterResults/Round2";
import MasterGrandFinal from "./components/MasterResults/GrandFinal";
import MasterStandings from "./components/MasterResults/MasterStandings";
import OpenBreak from "./components/MasterResults/OpenBreak";
import OpenAdj from "./components/MasterResults/OpenAdj";
import Participants from "./components/MasterResults/Participation";
import Institutions from "./components/MasterResults/Institution";

import Round1 from "./components/Rounds/Round1";
import Round2 from "./components/Rounds/Round2";
import Round3 from "./components/Rounds/Round3";
import Round4 from "./components/Rounds/Round4";
import Round5 from "./components/Rounds/Round5";
import Round6 from "./components/Rounds/Round6";
import Round7 from "./components/Rounds/Round7";
import Round8 from "./components/Rounds/Round8";
import Round9 from "./components/Rounds/Round9";
import PartialDoubleOcto from "./components/Rounds/Partial-double-octo-finals";
import OctoFinals from "./components/Rounds/Octo-finals";
import QuarterFinals from "./components/Rounds/Quater-finals";
import SemiFinals from "./components/Rounds/Semi-Final";
import GrandFinal from "./components/Rounds/Grand-Final";
import ESLSemiFinals from "./components/Rounds/ESL-SemiFinals";
import ESLGrandFinal from "./components/Rounds/ESL-GrandFinal";
import EFLGrandFinal from "./components/Rounds/EFL-GrandFinal";

function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/agora-internal" element={<WUDCInternal />} />
      <Route path="/tournament-admin" element={<TabbycatAdminDashboard />} />

      {/* Masters Hub */}
      <Route path="/masters" element={<WUDCMasters />} />

      {/* Masters Results */}
      <Route path="/MasterResults" element={<ResultsIndex />} />
      <Route path="/MasterResults/round-1" element={<MastersRound1 />} />
      <Route path="/MasterResults/round-2" element={<MastersRound2 />} />
      <Route path="/MasterResults/grand-final" element={<MasterGrandFinal />} />
      <Route path="/MasterResults/MasterStandings" element={<MasterStandings />} />
      <Route path="/MasterResults/Masterstandings" element={<MasterStandings />} />
      <Route path="/MasterResults/OpenBreak" element={<OpenBreak />} />
      <Route path="/MasterResults/OpenAdj" element={<OpenAdj />} />
      <Route path="/MasterResults/Participation" element={<Participants />} />
      <Route path="/MasterResults/Institutions" element={<Institutions />} />

      {/* Tab Routes */}
      <Route path="/tab/teams" element={<TeamTab />} />
      <Route path="/tab/esl" element={<ESLTeamTab />} />
      <Route path="/tab/efl" element={<EFLTeamTab />} />
      <Route path="/tab/speakers" element={<SpeakerTab />} />
      <Route path="/tab/english" element={<ESLSpeakerTab />} />
      <Route path="/tab/foreign" element={<EFLSpeakerTab />} />

      {/* Motion, Break & Participants */}
      <Route path="/motions-tab" element={<MotionsTab />} />
      <Route path="/motions" element={<MotionsTab />} />
      <Route path="/motion2-tab" element={<Motion2 />} />
      <Route path="/participants" element={<ParticipantsTab />} />
      <Route path="/institutions" element={<Institutions />} />
      <Route path="/break/:category" element={<TabbycatBreakView />} />
      <Route path="/break" element={<TabbycatBreakView />} />

      {/* Standard Results Dropdown Routes */}
      <Route path="/results" element={<Round1 />} />
      <Route path="/results/round-1" element={<Round1 />} />
      <Route path="/results/round-2" element={<Round2 />} />
      <Route path="/results/round-3" element={<Round3 />} />
      <Route path="/results/round-4" element={<Round4 />} />
      <Route path="/results/round-5" element={<Round5 />} />
      <Route path="/results/round-6" element={<Round6 />} />
      <Route path="/results/round-7" element={<Round7 />} />
      <Route path="/results/round-8" element={<Round8 />} />
      <Route path="/results/round-9" element={<Round9 />} />
      <Route path="/results/partial-double-octo-finals" element={<PartialDoubleOcto />} />
      <Route path="/results/octo-finals" element={<OctoFinals />} />
      <Route path="/results/quarter-finals" element={<QuarterFinals />} />
      <Route path="/results/semi-finals" element={<SemiFinals />} />
      <Route path="/results/grand-final" element={<GrandFinal />} />
      <Route path="/results/esl-semi-finals" element={<ESLSemiFinals />} />
      <Route path="/results/esl-grand-final" element={<ESLGrandFinal />} />
      <Route path="/results/efl-grand-final" element={<EFLGrandFinal />} />

      <Route path="*" element={<PublicHome />} />
    </Routes>
  );
}

export default App;
