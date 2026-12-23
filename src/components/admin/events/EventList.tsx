import { useState } from "react";
import {
  CalendarDays,
  ExternalLink,
  Eye,
  EyeOff,
  Pencil,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";
import { formatDateRange } from "@/lib/dates";
import { EVENT_TYPES, eventPath } from "@/lib/events";
import type { EventStatus, EventType } from "@/types/api";
import {
  AdminPage,
  ConfirmDelete,
  EmptyState,
  IconAction,
  IconLink,
  ListPanel,
  ListRow,
  ResultCount,
  SearchField,
  SectionDescription,
  StatStrip,
  StatusBadge,
  Thumb,
  type Tone,
} from "../AdminUI";
import type { EventData } from "./EventForm";

interface EventListProps {
  type: EventType;
  events: EventData[];
  onEdit: (event: EventData) => void;
  onAdd: () => void;
  onRefresh: () => void;
  onToggleVisibility: (id: string, isVisible: boolean) => void;
}

const TONES: Record<EventStatus, Tone> = {
  current: "success",
  upcoming: "info",
  past: "neutral",
};

/** All exhibitions, conferences or workshops, with search and filters. */
const EventList = ({
  type,
  events,
  onEdit,
  onAdd,
  onRefresh,
  onToggleVisibility,
}: EventListProps) => {
  const { toast } = useToast();
  const { one, many, title, section, current } = EVENT_TYPES[type];
  const statusLabels: Record<EventStatus, string> = {
    current,
    upcoming: "Upcoming",
    past: "Past",
  };
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [visibilityFilter, setVisibilityFilter] = useState<string>("all");

  const handleDelete = async (event: EventData) => {
    try {
      await apiClient.deleteEvent(type, parseInt(event.id));
      onRefresh();
      toast({ title: `“${event.title}” deleted` });
    } catch (error) {
      console.error(`Error deleting ${one}:`, error);
      toast({
        title: `Couldn't delete the ${one}`,
        variant: "destructive",
      });
    }
  };

  const handleToggleVisibility = async (event: EventData) => {
    const isVisible = !event.isVisible;
    try {
      await apiClient.toggleEventVisibility(
        type,
        parseInt(event.id),
        isVisible
      );
      onToggleVisibility(event.id, isVisible);
      toast({
        title: isVisible
          ? `“${event.title}” is now on the website`
          : `“${event.title}” is now hidden`,
      });
    } catch (error) {
      console.error(`Error toggling ${one} visibility:`, error);
      toast({
        title: "Couldn't change the visibility",
        variant: "destructive",
      });
    }
  };

  const search = searchTerm.toLowerCase();
  const filteredEvents = events.filter((event) => {
    const matchesSearch = [
      event.title,
      event.description,
      event.location,
      event.curator,
    ].some((text) => text.toLowerCase().includes(search));

    const matchesStatus =
      statusFilter === "all" || event.status === statusFilter;

    const matchesVisibility =
      visibilityFilter === "all" ||
      (visibilityFilter === "visible" && event.isVisible) ||
      (visibilityFilter === "hidden" && !event.isVisible);

    return matchesSearch && matchesStatus && matchesVisibility;
  });

  const count = (status: EventStatus) =>
    events.filter((e) => e.status === status).length;
  const filtered =
    searchTerm !== "" || statusFilter !== "all" || visibilityFilter !== "all";

  return (
    <AdminPage
      title={title}
      description={
        <SectionDescription page={section} title={title}>
          Shown on the {title} page, and on the home page until they are past.
        </SectionDescription>
      }
      actions={
        <Button onClick={onAdd}>
          <Plus aria-hidden="true" />
          New {one}
        </Button>
      }
    >
      <StatStrip
        items={[
          { label: current, value: count("current") },
          { label: "Upcoming", value: count("upcoming") },
          { label: "Past", value: count("past") },
          {
            label: "Hidden",
            value: events.filter((e) => !e.isVisible).length,
          },
        ]}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchField
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={`Search ${many}`}
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="bg-white sm:w-40" aria-label="Status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any status</SelectItem>
              <SelectItem value="current">{current}</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="past">Past</SelectItem>
            </SelectContent>
          </Select>
          <Select value={visibilityFilter} onValueChange={setVisibilityFilter}>
            <SelectTrigger className="bg-white sm:w-40" aria-label="Visibility">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any visibility</SelectItem>
              <SelectItem value="visible">Shown</SelectItem>
              <SelectItem value="hidden">Hidden</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-3">
        <ResultCount
          shown={filteredEvents.length}
          total={events.length}
          noun={events.length === 1 ? one : many}
          onClear={
            filtered
              ? () => {
                  setSearchTerm("");
                  setStatusFilter("all");
                  setVisibilityFilter("all");
                }
              : undefined
          }
        />

        {filteredEvents.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title={events.length === 0 ? `No ${many} yet` : `No ${many} match`}
            description={
              events.length === 0
                ? "Create the first one to show it on the website."
                : "Try another search or filter."
            }
            action={
              events.length === 0 && (
                <Button onClick={onAdd}>
                  <Plus aria-hidden="true" />
                  New {one}
                </Button>
              )
            }
          />
        ) : (
          <ListPanel>
            {filteredEvents.map((event) => {
              const details = [
                formatDateRange(event.startDate, event.endDate),
                event.location,
              ].filter(Boolean);
              return (
                <ListRow key={event.id}>
                  <Thumb src={event.featuredImage} shape="poster" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <button
                        type="button"
                        onClick={() => onEdit(event)}
                        className="min-w-0 truncate text-left text-sm font-medium text-ink hover:underline focus-visible:underline focus-visible:outline-none"
                      >
                        {event.title}
                      </button>
                      <StatusBadge tone={TONES[event.status]}>
                        {statusLabels[event.status]}
                      </StatusBadge>
                      {!event.isVisible && (
                        <StatusBadge tone="muted" icon={EyeOff}>
                          Hidden
                        </StatusBadge>
                      )}
                    </div>
                    {details.length > 0 && (
                      <p className="mt-1 truncate text-[13px] text-mist">
                        {details.join(" · ")}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center">
                    {event.isVisible && (
                      <span className="hidden sm:inline-flex">
                        <IconLink
                          label="View on website"
                          icon={ExternalLink}
                          href={eventPath({ type, slug: event.slug })}
                        />
                      </span>
                    )}
                    <IconAction
                      label={
                        event.isVisible
                          ? "Hide from website"
                          : "Show on website"
                      }
                      icon={event.isVisible ? EyeOff : Eye}
                      onClick={() => handleToggleVisibility(event)}
                    />
                    <IconAction
                      label="Edit"
                      icon={Pencil}
                      onClick={() => onEdit(event)}
                    />
                    <ConfirmDelete
                      title={`Delete this ${one}?`}
                      description={
                        <>
                          “{event.title}” will be removed from the website and
                          the admin. This can't be undone.
                        </>
                      }
                      onConfirm={() => handleDelete(event)}
                    />
                  </div>
                </ListRow>
              );
            })}
          </ListPanel>
        )}
      </div>
    </AdminPage>
  );
};

export default EventList;
