import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import EventCard, { type EventSummary } from "@/components/EventCard";
import ImageWithFallback from "@/components/ImageWithFallback";
import { formatDateRange } from "@/lib/dates";
import {
  EVENT_TYPES,
  eventPath,
  statusLabel,
  type EventView,
} from "@/lib/events";
import { imageUrl } from "@/lib/images";

const linkCover =
  "after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink";

const Poster = ({
  event,
  width,
  className,
}: {
  event: EventSummary;
  width: number;
  className: string;
}) => (
  <ImageWithFallback
    src={imageUrl(event.featured_image, {
      width,
      height: Math.round((width * 4) / 3),
      crop: "fill",
    })}
    alt=""
    loading="lazy"
    decoding="async"
    className={`${className} object-cover bg-sand`}
    fallback={
      <div className={`${className} bg-sand flex items-center justify-center`}>
        <span className="text-4xl text-mist" aria-hidden="true">
          {event.title.trim().charAt(0)}
        </span>
      </div>
    }
  />
);

/** "Cards" view: poster beside the title, details and an excerpt. */
const WideCard = ({ event }: { event: EventSummary }) => {
  const dates = formatDateRange(event.start_date, event.end_date);
  return (
    <article className="group relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-6 border-t border-line pt-6">
      <div className="overflow-hidden">
        <Poster
          event={event}
          width={420}
          className="aspect-[3/4] w-full transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col gap-3">
        <p className="eyebrow text-mist">{statusLabel(event)}</p>
        <h3 className="font-medium text-2xl md:text-3xl leading-tight">
          <Link to={eventPath(event)} className={linkCover}>
            {event.title.trim()}
          </Link>
        </h3>
        <p className="text-sm text-stone">
          {[dates, event.location?.trim()].filter(Boolean).join(" · ")}
        </p>
        {event.curator?.trim() && (
          <p className="text-sm text-mist">Curated by {event.curator.trim()}</p>
        )}
        {event.description && (
          <p className="text-sm leading-relaxed text-stone line-clamp-4">
            {event.description.trim()}
          </p>
        )}
        <span
          className="mt-auto inline-flex items-center gap-2 text-sm font-medium"
          aria-hidden="true"
        >
          View {EVENT_TYPES[event.type].one}
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
};

/** "List" view: one compact row per event. */
const Row = ({ event }: { event: EventSummary }) => {
  const dates = formatDateRange(event.start_date, event.end_date);
  return (
    <li className="group relative grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-5 gap-y-1 border-b border-line py-4 md:grid-cols-[64px_minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1fr)]">
      <Poster
        event={event}
        width={128}
        className="row-span-2 md:row-span-1 aspect-[3/4] w-full"
      />
      <h3 className="font-medium text-xl md:text-2xl leading-snug">
        <Link
          to={eventPath(event)}
          className={`${linkCover} group-hover:underline underline-offset-4 decoration-1`}
        >
          {event.title.trim()}
        </Link>
      </h3>
      <p className="text-sm text-stone">{dates}</p>
      <p className="hidden md:block text-sm text-mist">
        {event.location?.trim()}
      </p>
    </li>
  );
};

/** Events in the chosen layout. */
const EventList = ({
  events,
  view,
}: {
  events: EventSummary[];
  view: EventView;
}) => {
  if (view === "list") {
    return (
      <ul className="border-t border-line">
        {events.map((event) => (
          <Row key={event.id} event={event} />
        ))}
      </ul>
    );
  }
  if (view === "cards") {
    return (
      <div className="grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-2">
        {events.map((event) => (
          <WideCard key={event.id} event={event} />
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
      {events.map((event) => (
        <EventCard key={event.id} event={event} />
      ))}
    </div>
  );
};

export default EventList;
