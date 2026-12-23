import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";
import { EVENT_TYPES } from "@/lib/events";
import type { Artwork, EventType, GalleryEvent, Person } from "@/types/api";
import { AdminPage, LoadingPanel } from "../AdminUI";
import EventForm, { type EventData } from "./EventForm";
import EventList from "./EventList";

const toEventData = (event: GalleryEvent): EventData => ({
  id: event.id.toString(),
  title: event.title,
  slug: event.slug,
  description: event.description || "",
  startDate: event.start_date,
  endDate: event.end_date,
  location: event.location || "",
  curator: event.curator || "",
  status: event.status,
  featuredImage: event.featured_image || "",
  galleryImages: event.gallery_images,
  assignedArtists: Array.isArray(event.assigned_artists)
    ? event.assigned_artists
    : [],
  assignedArtworks: Array.isArray(event.assigned_artworks)
    ? event.assigned_artworks
    : [],
  callForArtists: event.call_for_artists || false,
  ctaLink: event.cta_link || "",
  pressMediaName: event.press_media_name || "",
  pressMediaLink: event.press_media_link || "",
  isVisible: event.is_visible !== false,
});

/** The Exhibitions, Conferences and Workshops sections of the admin. */
const EventManagement = ({ type }: { type: EventType }) => {
  const { title, many } = EVENT_TYPES[type];
  const [events, setEvents] = useState<EventData[]>([]);
  const [artists, setArtists] = useState<Person[]>([]);
  const [artworks, setArtworks] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  // null: the list; "new": a new event; otherwise the event being edited
  const [editing, setEditing] = useState<EventData | "new" | null>(null);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [eventsData, artistsData, artworksData] = await Promise.all([
        apiClient.getAdminEvents(type),
        apiClient.getAdminPeople("artist"),
        apiClient.getAdminArtworks(),
      ]);
      setEvents(eventsData.map(toEventData));
      setArtists(artistsData);
      setArtworks(artworksData);
    } catch (error) {
      console.error(`Error fetching ${many}:`, error);
      toast({
        title: `Couldn't load the ${many}`,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast, type, many]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = () => {
    setEditing(null);
    // Reload so a new event gets its id and web address from the server
    fetchData();
  };

  const handleToggleVisibility = (id: string, isVisible: boolean) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isVisible } : e))
    );
  };

  if (loading) {
    return (
      <AdminPage title={title}>
        <LoadingPanel label={`Loading ${many}…`} />
      </AdminPage>
    );
  }

  if (editing) {
    return (
      <EventForm
        type={type}
        event={editing === "new" ? undefined : editing}
        artists={artists}
        artworks={artworks}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
        isEditing={editing !== "new"}
      />
    );
  }

  return (
    <EventList
      type={type}
      events={events}
      onEdit={setEditing}
      onAdd={() => setEditing("new")}
      onRefresh={fetchData}
      onToggleVisibility={handleToggleVisibility}
    />
  );
};

export default EventManagement;
