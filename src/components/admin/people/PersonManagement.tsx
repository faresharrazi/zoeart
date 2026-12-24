import { useCallback, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";
import { PERSON_TYPES } from "@/lib/people";
import type { BoardSection, Person, PersonType } from "@/types/api";
import { AdminPage, LoadingPanel } from "../AdminUI";
import BoardSections from "./BoardSections";
import PersonForm, { type PersonData } from "./PersonForm";
import PersonList from "./PersonList";

const toPersonData = (person: Person): PersonData => ({
  id: person.id.toString(),
  name: person.name,
  slug: person.slug,
  specialty: person.specialty || "",
  bio: person.bio || "",
  profileImage: person.profile_image || "",
  socialMedia: person.social_media || {},
  assignedArtworks: person.assigned_artworks || [],
  isVisible: person.is_visible !== false,
});

/** The Artists and Board sections of the admin. */
const PersonManagement = ({ type }: { type: PersonType }) => {
  const { title, many } = PERSON_TYPES[type];
  const [people, setPeople] = useState<PersonData[]>([]);
  const [sections, setSections] = useState<BoardSection[]>([]);
  const [loading, setLoading] = useState(true);
  // null: the list; "new": a new person; otherwise the person being edited
  const [editing, setEditing] = useState<PersonData | "new" | null>(null);
  const { toast } = useToast();

  const fetchPeople = useCallback(async () => {
    try {
      const [peopleData, sectionsData] = await Promise.all([
        apiClient.getAdminPeople(type),
        type === "board_member" ? apiClient.getAdminBoardSections() : [],
      ]);
      setPeople(peopleData.map(toPersonData));
      setSections(sectionsData);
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
    fetchPeople();
  }, [fetchPeople]);

  const handleSave = () => {
    setEditing(null);
    // Reload so a new person gets their id and web address from the server
    fetchPeople();
  };

  const handleToggleVisibility = (id: string, isVisible: boolean) => {
    setPeople((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isVisible } : p))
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
      <PersonForm
        type={type}
        person={editing === "new" ? undefined : editing}
        sections={sections}
        onSave={handleSave}
        onCancel={() => setEditing(null)}
        isEditing={editing !== "new"}
      />
    );
  }

  return (
    <PersonList
      type={type}
      people={people}
      sections={sections}
      onEdit={setEditing}
      onAdd={() => setEditing("new")}
      onRefresh={fetchPeople}
      onToggleVisibility={handleToggleVisibility}
    >
      {type === "board_member" && (
        <BoardSections
          sections={sections}
          people={people}
          onChange={fetchPeople}
        />
      )}
    </PersonList>
  );
};

export default PersonManagement;
