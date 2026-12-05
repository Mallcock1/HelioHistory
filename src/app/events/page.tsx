"use client";

import { useState, useMemo } from "react";
import { EVENTS } from "@/data/events";
import NavBar from "@/components/NavBar";
import { PHENOMENON_CONFIG } from "@/lib/types";
import type { SpaceWeatherEvent, PhenomenonType } from "@/lib/types";
import { formatEventDate, getEventSeverity, dateToYear, isEstimated, ESTIMATED_HINT, formatKp } from "@/lib/timeline-utils";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import EventDetailPanel from "@/components/timeline/EventDetailPanel";

type SortKey = "date" | "name" | "severity" | "dst" | "kp" | "flare" | "duration" | "impacts";
type SortDir = "asc" | "desc";
type MatchMode = "any" | "all";

export default function EventsPage() {
  const [search, setSearch] = useState("");
  const [selectedPhenomena, setSelectedPhenomena] = useState<PhenomenonType[]>([]);
  const [matchMode, setMatchMode] = useState<MatchMode>("any");
  const [sortKey, setSortKey] = useState<SortKey>("date");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [selectedEvent, setSelectedEvent] = useState<SpaceWeatherEvent | null>(null);

  const filteredEvents = useMemo(() => {
    let events = [...EVENTS];

    // Text search
    if (search) {
      const q = search.toLowerCase();
      events = events.filter(
        (e) =>
          e.name.toLowerCase().includes(q) ||
          e.summary.toLowerCase().includes(q) ||
          e.impacts.some((i) => i.description.toLowerCase().includes(q))
      );
    }

    // Phenomena filter: "any" = union (has at least one selected),
    // "all" = intersection (has every selected phenomenon).
    if (selectedPhenomena.length > 0) {
      events = events.filter((e) => {
        const types = new Set(e.phenomena.map((p) => p.type));
        return matchMode === "all"
          ? selectedPhenomena.every((t) => types.has(t))
          : selectedPhenomena.some((t) => types.has(t));
      });
    }

    // Sort
    events.sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case "date":
          cmp = dateToYear(a.startDate) - dateToYear(b.startDate);
          break;
        case "name":
          cmp = a.name.localeCompare(b.name);
          break;
        case "severity":
          cmp = getEventSeverity(a) - getEventSeverity(b);
          break;
        case "dst":
          cmp = (a.peakDst || 0) - (b.peakDst || 0);
          break;
        case "kp":
          cmp = (a.peakKp || 0) - (b.peakKp || 0);
          break;
        case "flare":
          cmp = (a.flareClass || "").localeCompare(b.flareClass || "");
          break;
        case "duration":
          cmp = (a.durationHours || 0) - (b.durationHours || 0);
          break;
        case "impacts":
          cmp = a.impacts.length - b.impacts.length;
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });

    return events;
  }, [search, selectedPhenomena, matchMode, sortKey, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir(sortDir === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  };

  const phenomenaTypes: PhenomenonType[] = [
    "geomag_storm",
    "solar_flare",
    "cme",
    "sep",
    "gle",
    "radio_blackout",
  ];

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden relative">
      <NavBar />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Filter bar */}
        <div className="flex-none border-b border-overlay/5">
          <div className="px-8 py-5 space-y-3">
          {/* Search */}
          <input
            type="text"
            placeholder="Search events, impacts, descriptions…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full max-w-md bg-overlay/5 border border-overlay/10 rounded-lg px-4 py-2 text-sm text-foreground placeholder:text-foreground/50 focus:outline-none focus:border-solar/50 focus:ring-1 focus:ring-solar/20 transition-colors"
          />

          {/* Phenomena filter */}
          <div className="flex gap-1.5 flex-wrap">
            {phenomenaTypes.map((type) => {
              const config = PHENOMENON_CONFIG[type];
              const isActive = selectedPhenomena.includes(type);
              return (
                <button
                  key={type}
                  onClick={() =>
                    setSelectedPhenomena((prev) =>
                      isActive
                        ? prev.filter((p) => p !== type)
                        : [...prev, type]
                    )
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors border ${
                    isActive
                      ? "border-overlay/20 bg-overlay/10 text-foreground"
                      : "border-overlay/5 text-foreground/55 hover:text-foreground/80 hover:bg-overlay/5"
                  }`}
                  style={isActive ? { color: config.color } : undefined}
                >
                  {config.label}
                </button>
              );
            })}
            {selectedPhenomena.length >= 2 && (
              <div className="flex items-center rounded-md border border-overlay/10 overflow-hidden">
                {(["any", "all"] as MatchMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setMatchMode(mode)}
                    title={
                      mode === "any"
                        ? "Match any selected phenomenon (union)"
                        : "Match all selected phenomena (intersection)"
                    }
                    className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                      matchMode === mode
                        ? "bg-overlay/10 text-foreground"
                        : "text-foreground/55 hover:text-foreground/80"
                    }`}
                  >
                    {mode === "any" ? "Match any" : "Match all"}
                  </button>
                ))}
              </div>
            )}
            {selectedPhenomena.length > 0 && (
              <button
                onClick={() => setSelectedPhenomena([])}
                className="px-2.5 py-1 rounded-md text-xs text-foreground/55 hover:text-foreground/80 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
          </div>
        </div>

        {/* Table */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="min-w-[900px] px-8">
            <table className="w-full">
              <thead className="sticky top-0 bg-background/90 backdrop-blur-xl z-10">
                <tr className="border-b border-overlay/5 text-xs text-foreground/55 uppercase tracking-wider">
                  <th className="px-4 py-3 text-left font-medium">
                    <button
                      onClick={() => toggleSort("date")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Date {sortKey === "date" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">
                    <button
                      onClick={() => toggleSort("name")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Event {sortKey === "name" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-left font-medium">Phenomena</th>
                  <th className="px-4 py-3 text-center font-medium">
                    <button
                      onClick={() => toggleSort("severity")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      G {sortKey === "severity" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    <button
                      onClick={() => toggleSort("dst")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Dst {sortKey === "dst" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    <button
                      onClick={() => toggleSort("kp")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Kp {sortKey === "kp" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-center font-medium">
                    <button
                      onClick={() => toggleSort("flare")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Flare {sortKey === "flare" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    <button
                      onClick={() => toggleSort("duration")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Duration {sortKey === "duration" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right font-medium">
                    <button
                      onClick={() => toggleSort("impacts")}
                      className="hover:text-foreground/90 transition-colors"
                    >
                      Impacts {sortKey === "impacts" && (sortDir === "asc" ? "↑" : "↓")}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map((event) => {
                  const severity = getEventSeverity(event);
                  return (
                    <tr
                      key={event.id}
                      onClick={() => setSelectedEvent(event)}
                      className="border-b border-overlay/3 hover:bg-overlay/3 cursor-pointer transition-colors group"
                    >
                      <td className="px-4 py-3 text-xs text-foreground/60 font-mono whitespace-nowrap">
                        {formatEventDate(event.startDate)}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm font-medium text-foreground group-hover:text-solar transition-colors">
                          {event.name}
                        </span>
                        <p className="text-xs text-foreground/55 mt-0.5 line-clamp-1">
                          {event.summary}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1 flex-wrap">
                          {/* One chip per phenomenon type (an event may list several flares). */}
                          {Array.from(new Set(event.phenomena.map((p) => p.type))).slice(0, 3).map((type) => (
                            <span
                              key={type}
                              className="text-[11px] px-1.5 py-0.5 rounded border border-overlay/10"
                              style={{ color: PHENOMENON_CONFIG[type].color }}
                            >
                              {PHENOMENON_CONFIG[type].shortLabel}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {event.noaaGScale ? (
                          <Badge
                            variant="outline"
                            className="text-[11px] border-overlay/20"
                            style={{
                              color:
                                severity >= 4
                                  ? "var(--severity-extreme)"
                                  : severity >= 3
                                    ? "var(--severity-strong)"
                                    : "var(--severity-moderate)",
                            }}
                          >
                            G{event.noaaGScale}
                          </Badge>
                        ) : (
                          <span className="text-xs text-foreground/40">–</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs">
                        {event.peakDst ? (
                          <span
                            className={
                              Math.abs(event.peakDst) >= 500
                                ? "text-severity-extreme"
                                : Math.abs(event.peakDst) >= 200
                                  ? "text-severity-severe"
                                  : "text-foreground/60"
                            }
                          >
                            {isEstimated(event, "peakDst") && <span title={ESTIMATED_HINT}>≈</span>}
                            {event.peakDst}
                          </span>
                        ) : (
                          <span className="text-foreground/40">–</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs">
                        {event.peakKp ? (
                          <span
                            className={
                              Math.round(event.peakKp) >= 8
                                ? "text-severity-extreme"
                                : Math.round(event.peakKp) >= 6
                                  ? "text-severity-strong"
                                  : "text-foreground/60"
                            }
                          >
                            {isEstimated(event, "peakKp") && <span title={ESTIMATED_HINT}>≈</span>}
                            {formatKp(event.peakKp)}
                          </span>
                        ) : (
                          <span className="text-foreground/40">–</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-solar">
                        {event.flareClass ? (
                          <>
                            {isEstimated(event, "flareClass") && <span title={ESTIMATED_HINT}>≈</span>}
                            {event.flareClass}
                          </>
                        ) : (
                          <span className="text-foreground/40">–</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-xs text-foreground/60">
                        {event.durationHours}h
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-xs text-foreground/55">
                          {event.impacts.length}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </ScrollArea>
      </div>

      {/* Detail panel overlay */}
      <EventDetailPanel
        event={selectedEvent}
        onClose={() => setSelectedEvent(null)}
      />
    </div>
  );
}
