import { Link } from "react-router-dom";
import EventStrip from "@/components/EventStrip";
import Hero from "@/components/Hero";
import NewsletterForm from "@/components/NewsletterForm";
import { Container, PageLayout } from "@/components/PageLayout";
import { useApi } from "@/hooks/useApi";
import { usePageDataFromDB } from "@/hooks/usePageDataFromDB";
import { useSeo } from "@/hooks/useSeo";
import { apiClient } from "@/lib/apiClient";
import { EVENT_TYPES } from "@/lib/events";
import type { EventType, GalleryEvent } from "@/types/api";

// Soonest first
const byStartDate = (
  a: { start_date: string | null },
  b: { start_date: string | null }
) => (a.start_date || "9999").localeCompare(b.start_date || "9999");

/** Events of a type that is only on the home page while its page is shown. */
const useOptionalEvents = (type: EventType) => {
  const { pageData } = usePageDataFromDB();
  const visible = pageData[EVENT_TYPES[type].section]?.isVisible === true;
  const { data = [] } = useApi<GalleryEvent[]>(
    async () => (visible ? apiClient.getEvents(type) : []),
    [type, visible]
  );
  return data.filter((e) => e.status !== "past").sort(byStartDate);
};

const Index = () => {
  const { homeSettings, pageData } = usePageDataFromDB();
  useSeo({ description: homeSettings?.description });

  const { data: exhibitions = [] } = useApi(
    () => apiClient.getEvents("exhibition"),
    []
  );
  const onView = exhibitions
    .filter((e) => e.status === "current")
    .sort(byStartDate);
  const upcoming = exhibitions
    .filter((e) => e.status === "upcoming")
    .sort(byStartDate);
  const conferences = useOptionalEvents("conference");
  const workshops = useOptionalEvents("workshop");
  const about = pageData.about;

  // Each row only appears when it has events
  const strips = [
    {
      type: "exhibition" as const,
      title: "On view now",
      events: onView,
      showStatus: false, // the title says it
    },
    {
      type: "exhibition" as const,
      // Says which ones when the other rows are there too
      title:
        conferences.length > 0 || workshops.length > 0
          ? "Upcoming exhibitions"
          : "Upcoming",
      events: upcoming,
    },
    { type: "conference" as const, title: "Conferences", events: conferences },
    { type: "workshop" as const, title: "Workshops", events: workshops },
  ].filter(({ events }) => events.length > 0);

  return (
    <PageLayout overlayNav>
      <Hero next={onView[0] ?? upcoming[0]} />

      {strips.map((strip, index) => (
        <EventStrip
          key={strip.title}
          {...strip}
          // Closer to the row above
          className={index > 0 ? "pt-0 md:pt-0" : undefined}
        />
      ))}

      {about?.isVisible !== false && about?.description && (
        <section className="bg-ink text-paper">
          <Container className="py-24 md:py-32 flex flex-col items-center gap-10 text-center">
            <p className="font-medium text-3xl md:text-[3.25rem] leading-[1.15] max-w-4xl">
              {about.description}
            </p>
            <Link
              to="/about"
              className="text-sm font-medium border-b border-paper pb-1 hover:text-paper/75 hover:border-paper/75"
            >
              About the gallery
            </Link>
          </Container>
        </section>
      )}

      <section aria-labelledby="newsletter-title">
        <Container className="py-24 md:py-28 grid gap-10 md:grid-cols-2 md:items-end">
          <h2
            id="newsletter-title"
            className="font-medium text-4xl md:text-5xl leading-[1.1] max-w-lg"
          >
            Be the first to know about new exhibitions.
          </h2>
          <NewsletterForm />
        </Container>
      </section>
    </PageLayout>
  );
};

export default Index;
