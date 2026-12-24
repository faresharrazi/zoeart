import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, LayoutList, List } from "lucide-react";
import type { EventSummary } from "@/components/EventCard";
import EventList from "@/components/EventList";
import { FilterBar, FilterSearch, FilterSelect } from "@/components/FilterBar";
import { toolButtonClass } from "@/components/filterStyles";
import {
  Container,
  LoadingState,
  PageHeader,
  PageLayout,
  RequireVisiblePage,
} from "@/components/PageLayout";
import { useApi } from "@/hooks/useApi";
import { usePageDataFromDB } from "@/hooks/usePageDataFromDB";
import { useSeo } from "@/hooks/useSeo";
import { apiClient } from "@/lib/apiClient";
import { byStartDateDesc } from "@/lib/dates";
import {
  EVENT_TYPES,
  EVENT_VIEWS,
  eventYears,
  filterEvents,
  type EventFilters,
  type EventView,
} from "@/lib/events";
import type { EventStatus, EventType } from "@/types/api";

const VIEW_ICONS = { grid: LayoutGrid, cards: LayoutList, list: List };

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <section className="pt-8 pb-12 md:pt-10 md:pb-16">
    <h2 className="font-medium text-3xl md:text-4xl mb-10">{title}</h2>
    {children}
  </section>
);

/** The Exhibitions, Conferences and Workshops pages. */
const Events = ({ type }: { type: EventType }) => {
  const info = EVENT_TYPES[type];
  const { pageData } = usePageDataFromDB();
  const page = pageData[info.section];
  const { data: events = [], loading } = useApi(
    () => apiClient.getEvents(type),
    [type]
  );
  const title = page?.title?.trim() || info.title;
  useSeo({ title, description: page?.description });

  const statusOptions: { value: EventStatus; label: string }[] = [
    { value: "current", label: info.current },
    { value: "upcoming", label: "Upcoming" },
    { value: "past", label: "Past" },
  ];
  const total = `${events.length} ${events.length === 1 ? info.one : info.many}`;

  // Search, filters and layout live in the URL, so a view can be shared
  const [params, setParams] = useSearchParams();
  const statusParam = params.get("status") || "";
  const filters: EventFilters = {
    q: params.get("q") || "",
    status: statusOptions.some((o) => o.value === statusParam)
      ? (statusParam as EventStatus)
      : "",
    year: params.get("year") || "",
  };
  const viewParam = params.get("view") || "";
  const view: EventView =
    viewParam in EVENT_VIEWS ? (viewParam as EventView) : "grid";

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value && !(key === "view" && value === "grid")) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const isFiltered = Boolean(filters.q || filters.status || filters.year);
  const clearFilters = () => {
    const next = new URLSearchParams();
    if (view !== "grid") next.set("view", view);
    setParams(next, { replace: true });
  };

  const years = useMemo(() => eventYears(events), [events]);
  const results = useMemo(
    () => filterEvents(events, filters),
    // filters is derived from params
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [events, params.toString()]
  );

  const withStatus = (status: EventStatus) =>
    results.filter((e) => e.status === status).sort(byStartDateDesc);
  const current = withStatus("current");
  const upcoming = withStatus("upcoming").reverse(); // soonest first
  const past = withStatus("past");

  // Archive grouped by the year each event opened (except in the list,
  // which shows dates on every row)
  const archiveYears = new Map<string, EventSummary[]>();
  for (const event of past) {
    const year = event.start_date?.slice(0, 4) || "Undated";
    archiveYears.set(year, [...(archiveYears.get(year) || []), event]);
  }

  return (
    <RequireVisiblePage page={info.section}>
      <PageLayout>
        <PageHeader
          title={title}
          description={page?.description && <p>{page.description}</p>}
        />

        <Container>
          {loading ? (
            <LoadingState label={`Loading ${info.many}…`} />
          ) : events.length === 0 ? (
            <p className="border-t border-line py-20 text-mist">
              No {info.many} to show yet.
            </p>
          ) : (
            <>
              <FilterBar
                id={info.section}
                summary={isFiltered ? `${results.length} of ${total}` : total}
                isFiltered={isFiltered}
                onClear={clearFilters}
                actions={
                  <div role="group" aria-label="Layout" className="flex gap-1">
                    {(Object.keys(EVENT_VIEWS) as EventView[]).map((option) => {
                      const Icon = VIEW_ICONS[option];
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setParam("view", option)}
                          aria-pressed={view === option}
                          className={toolButtonClass(view === option)}
                        >
                          <Icon className="w-4 h-4" aria-hidden="true" />
                          <span className="sr-only sm:not-sr-only">
                            {EVENT_VIEWS[option]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                }
              >
                <form
                  role="search"
                  aria-label={`Search ${info.many}`}
                  onSubmit={(e) => e.preventDefault()}
                  className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))] md:gap-x-8 md:items-end"
                >
                  <FilterSearch
                    id="event-search"
                    value={filters.q}
                    onChange={(v) => setParam("q", v)}
                    placeholder="Title, place, curator…"
                    className="col-span-2 md:col-span-1"
                  />
                  <FilterSelect
                    id="filter-status"
                    label="Status"
                    value={filters.status}
                    options={statusOptions}
                    onChange={(v) => setParam("status", v)}
                  />
                  <FilterSelect
                    id="filter-year"
                    label="Year"
                    value={filters.year}
                    options={years.map((y) => ({ value: y, label: y }))}
                    onChange={(v) => setParam("year", v)}
                  />
                </form>
              </FilterBar>

              {results.length === 0 ? (
                <p className="py-20 text-mist">
                  No {info.many} match these filters.
                </p>
              ) : (
                <>
                  {current.length > 0 && (
                    <Section title={info.current}>
                      <EventList events={current} view={view} />
                    </Section>
                  )}
                  {upcoming.length > 0 && (
                    <Section title="Upcoming">
                      <EventList events={upcoming} view={view} />
                    </Section>
                  )}
                  {past.length > 0 && (
                    <Section title="Archive">
                      {view === "list" ? (
                        <EventList events={past} view={view} />
                      ) : (
                        <div className="space-y-16">
                          {[...archiveYears].map(([year, items]) => (
                            <div key={year}>
                              <h3 className="eyebrow text-mist mb-8">{year}</h3>
                              <EventList events={items} view={view} />
                            </div>
                          ))}
                        </div>
                      )}
                    </Section>
                  )}
                </>
              )}
            </>
          )}
        </Container>
      </PageLayout>
    </RequireVisiblePage>
  );
};

export default Events;
