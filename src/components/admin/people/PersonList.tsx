import { useState, type ReactNode } from "react";
import { ExternalLink, Eye, EyeOff, Pencil, Plus, Users } from "lucide-react";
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
import { PERSON_TYPES, personPath } from "@/lib/people";
import type { BoardSection, PersonType } from "@/types/api";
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
  StatusBadge,
  Thumb,
} from "../AdminUI";
import type { PersonData } from "./PersonForm";

interface PersonListProps {
  type: PersonType;
  people: PersonData[];
  sections: BoardSection[];
  /** Shown above the list */
  children?: ReactNode;
  onEdit: (person: PersonData) => void;
  onAdd: () => void;
  onRefresh: () => void;
  onToggleVisibility: (id: string, isVisible: boolean) => void;
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

/** Profile photo, or the person's initials when there is none. */
const PersonAvatar = ({ person }: { person: PersonData }) =>
  person.profileImage ? (
    <Thumb src={person.profileImage} shape="round" />
  ) : (
    <span
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-mist"
      aria-hidden="true"
    >
      {initials(person.name)}
    </span>
  );

/** All artists or board members, with search and filters. */
const PersonList = ({
  type,
  people,
  sections,
  children,
  onEdit,
  onAdd,
  onRefresh,
  onToggleVisibility,
}: PersonListProps) => {
  const { toast } = useToast();
  const { one, many, title, section, specialtyLabel } = PERSON_TYPES[type];
  const specialtyName = specialtyLabel.toLowerCase();
  const [searchTerm, setSearchTerm] = useState("");
  const [visibilityFilter, setVisibilityFilter] = useState<string>("all");
  const [specialtyFilter, setSpecialtyFilter] = useState<string>("all");

  const handleDelete = async (person: PersonData) => {
    try {
      await apiClient.deletePerson(type, parseInt(person.id));
      onRefresh();
      toast({ title: `${person.name} deleted` });
    } catch (error) {
      console.error(`Error deleting ${one}:`, error);
      toast({ title: `Couldn't delete the ${one}`, variant: "destructive" });
    }
  };

  const handleToggleVisibility = async (person: PersonData) => {
    const isVisible = !person.isVisible;
    try {
      await apiClient.updatePerson(type, parseInt(person.id), {
        is_visible: isVisible,
      });
      onToggleVisibility(person.id, isVisible);
      toast({
        title: isVisible
          ? `${person.name} is now on the website`
          : `${person.name} is now hidden`,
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
  const filteredPeople = people.filter((person) => {
    const matchesSearch = [person.name, person.specialty, person.bio].some(
      (text) => text.toLowerCase().includes(search)
    );

    const matchesVisibility =
      visibilityFilter === "all" ||
      (visibilityFilter === "visible" && person.isVisible) ||
      (visibilityFilter === "hidden" && !person.isVisible);

    const matchesSpecialty =
      specialtyFilter === "all" ||
      person.specialty.toLowerCase().includes(specialtyFilter.toLowerCase());

    return matchesSearch && matchesVisibility && matchesSpecialty;
  });

  const specialties = [
    ...new Set(people.map((a) => a.specialty).filter(Boolean)),
  ].sort((a, b) => a.localeCompare(b));
  const filtered =
    searchTerm !== "" ||
    visibilityFilter !== "all" ||
    specialtyFilter !== "all";

  return (
    <AdminPage
      title={title}
      description={
        <SectionDescription page={section} title={title}>
          The {many} shown on the {title} page, each with their own profile.
        </SectionDescription>
      }
      actions={
        <Button onClick={onAdd}>
          <Plus aria-hidden="true" />
          New {one}
        </Button>
      }
    >
      {children}

      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchField
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={`Search ${many}`}
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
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
          {specialties.length > 0 && (
            <Select value={specialtyFilter} onValueChange={setSpecialtyFilter}>
              <SelectTrigger
                className="bg-white sm:w-44"
                aria-label={specialtyLabel}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any {specialtyName}</SelectItem>
                {specialties.map((specialty) => (
                  <SelectItem key={specialty} value={specialty}>
                    {specialty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <ResultCount
          shown={filteredPeople.length}
          total={people.length}
          noun={people.length === 1 ? one : many}
          onClear={
            filtered
              ? () => {
                  setSearchTerm("");
                  setVisibilityFilter("all");
                  setSpecialtyFilter("all");
                }
              : undefined
          }
        />

        {filteredPeople.length === 0 ? (
          <EmptyState
            icon={Users}
            title={people.length === 0 ? `No ${many} yet` : `No ${many} match`}
            description={
              people.length === 0
                ? `Add the first ${one} to show them on the website.`
                : "Try another search or filter."
            }
            action={
              people.length === 0 && (
                <Button onClick={onAdd}>
                  <Plus aria-hidden="true" />
                  New {one}
                </Button>
              )
            }
          />
        ) : (
          <ListPanel>
            {filteredPeople.map((person) => {
              const detail = [
                person.specialty || person.bio,
                ...sections
                  .filter((s) => s.member_ids.includes(Number(person.id)))
                  .map((s) => s.title),
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <ListRow key={person.id}>
                  <PersonAvatar person={person} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <button
                        type="button"
                        onClick={() => onEdit(person)}
                        className="min-w-0 truncate text-left text-sm font-medium text-ink hover:underline focus-visible:underline focus-visible:outline-none"
                      >
                        {person.name}
                      </button>
                      {!person.isVisible && (
                        <StatusBadge tone="muted" icon={EyeOff}>
                          Hidden
                        </StatusBadge>
                      )}
                    </div>
                    {detail && (
                      <p className="mt-1 truncate text-[13px] text-mist">
                        {detail}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center">
                    {person.isVisible && person.slug && (
                      <span className="hidden sm:inline-flex">
                        <IconLink
                          label="View on website"
                          icon={ExternalLink}
                          href={personPath({ type, slug: person.slug })}
                        />
                      </span>
                    )}
                    <IconAction
                      label={
                        person.isVisible
                          ? "Hide from website"
                          : "Show on website"
                      }
                      icon={person.isVisible ? EyeOff : Eye}
                      onClick={() => handleToggleVisibility(person)}
                    />
                    <IconAction
                      label="Edit"
                      icon={Pencil}
                      onClick={() => onEdit(person)}
                    />
                    <ConfirmDelete
                      title={`Delete this ${one}?`}
                      description={
                        <>
                          {person.name} will be removed from the website and the
                          admin. This can't be undone.
                        </>
                      }
                      onConfirm={() => handleDelete(person)}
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

export default PersonList;
