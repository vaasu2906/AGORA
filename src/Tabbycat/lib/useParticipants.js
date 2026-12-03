import { useMemo } from "react";
import { useTabbycatQuery } from "./useTabbycatQuery";

export function useParticipants(tournament = "open") {
  const { data, loading, error, refetch } = useTabbycatQuery(
    `/api/tabbycat/${tournament}/participants`
  );

  const participants = useMemo(() => {
    if (!data?.speakers) return [];
    return data.speakers.map((s, idx) => ({
      _id: `${s.team?.id || "spk"}-${idx}`,
      name: s.name,
      categories: s.categories || [],
      team: s.team,
    }));
  }, [data]);

  return {
    participants,
    teams: data?.teams || [],
    adjudicators: data?.adjudicators || [],
    counts: data?.counts || { teams: 0, speakers: 0, adjudicators: 0 },
    loading,
    error,
    refetch,
  };
}
