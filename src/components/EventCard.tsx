import { Link } from "react-router-dom";
import ImageWithFallback from "@/components/ImageWithFallback";
import { formatDateRange } from "@/lib/dates";
import { eventPath, statusLabel } from "@/lib/events";
import { imageSrcSet, imageUrl } from "@/lib/images";
import type { GalleryEvent } from "@/types/api";

export type EventSummary = Pick<
  GalleryEvent,
  | "id"
  | "type"
  | "slug"
  | "title"
  | "status"
  | "start_date"
  | "end_date"
  | "location"
  | "featured_image"
  | "description"
  | "curator"
>;

/** Poster, title, dates and place; the whole card links to the event. */
const EventCard = ({
  event,
  headingLevel: Heading = "h3",
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 80vw",
  showStatus = true,
}: {
  event: EventSummary;
  headingLevel?: "h2" | "h3";
  sizes?: string;
  /** Off where a heading already says it ("On view now") */
  showStatus?: boolean;
}) => {
  const dates = formatDateRange(event.start_date, event.end_date);
  const meta = [dates, event.location?.trim()].filter(Boolean).join(" · ");

  return (
    <article className="group relative flex flex-col gap-4">
      <div className="aspect-[3/4] overflow-hidden bg-sand">
        <ImageWithFallback
          src={imageUrl(event.featured_image, {
            width: 680,
            height: 906,
            crop: "fill",
          })}
          srcSet={imageSrcSet(event.featured_image, [340, 520, 680, 1020], {
            width: 680,
            height: 906,
            crop: "fill",
          })}
          sizes={sizes}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          fallback={
            <div className="h-full w-full flex items-center justify-center">
              <span className="text-6xl text-mist" aria-hidden="true">
                {event.title.trim().charAt(0)}
              </span>
            </div>
          }
        />
      </div>
      <div className="space-y-1.5">
        {showStatus && event.status === "current" && (
          <p className="eyebrow text-ink">{statusLabel(event)}</p>
        )}
        <Heading className="font-medium text-[22px] leading-snug">
          {/* The link covers the whole card */}
          <Link
            to={eventPath(event)}
            className="after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ink"
          >
            {event.title.trim()}
          </Link>
        </Heading>
        {meta && <p className="text-sm text-mist">{meta}</p>}
      </div>
    </article>
  );
};

export default EventCard;
