import { Link } from "react-router-dom";
import {
  Container,
  LoadingState,
  PageHeader,
  PageLayout,
  RequireVisiblePage,
} from "@/components/PageLayout";
import SocialLinks from "@/components/SocialLinks";
import { useApi } from "@/hooks/useApi";
import { usePageDataFromDB } from "@/hooks/usePageDataFromDB";
import { useSeo } from "@/hooks/useSeo";
import { apiClient } from "@/lib/apiClient";
import { PERSON_TYPES, personPath } from "@/lib/people";
import { cn } from "@/lib/utils";
import type { BoardSection, Person, PersonType } from "@/types/api";

/** One person per row, linking to their page. */
const PersonRows = ({
  people,
  grouped = false,
}: {
  people: Person[];
  /** Under a section title: smaller names, one heading level down */
  grouped?: boolean;
}) => {
  const Heading = grouped ? "h3" : "h2";
  return (
    <ul className={cn(!grouped && "border-t border-line")}>
      {people.map((person) => (
        <li
          key={person.id}
          className={cn(
            "group relative flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-b border-line",
            grouped ? "py-5 first:pt-0 last:border-b-0 last:pb-0" : "py-7"
          )}
        >
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <Heading
              className={cn(
                "font-medium",
                grouped ? "text-2xl md:text-3xl" : "text-3xl md:text-4xl"
              )}
            >
              {/* The link covers the whole row; social links sit above it */}
              <Link
                to={personPath(person)}
                className="after:absolute after:inset-0 group-hover:underline underline-offset-[6px] decoration-1 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ink"
              >
                {person.name.trim()}
              </Link>
            </Heading>
            {person.specialty && (
              <p className="text-sm text-mist">{person.specialty}</p>
            )}
          </div>
          <SocialLinks
            links={person.social_media}
            ownerName={person.name.trim()}
          />
        </li>
      ))}
    </ul>
  );
};

/** The board's sections with their people, then anyone not in a section. */
const groupBySection = (people: Person[], sections: BoardSection[]) => {
  const groups = sections.map(({ id, title, member_ids }) => ({
    id,
    title,
    people: people.filter((person) => member_ids.includes(person.id)),
  }));
  const others = people.filter(
    (person) => !sections.some((s) => s.member_ids.includes(person.id))
  );
  return [...groups, { id: 0, title: "Other members", people: others }].filter(
    (group) => group.people.length > 0
  );
};

/** The Artists and Board pages. */
const People = ({ type }: { type: PersonType }) => {
  const info = PERSON_TYPES[type];
  const { pageData } = usePageDataFromDB();
  const page = pageData[info.section];
  const { data, loading } = useApi(
    () =>
      Promise.all([
        apiClient.getPeople(type),
        type === "board_member" ? apiClient.getBoardSections() : [],
      ]),
    [type]
  );
  const [people, allSections] = data ?? [[], []];
  const sections = allSections.filter((s) => s.member_ids.length > 0);
  const title = page?.title?.trim() || info.title;
  useSeo({ title, description: page?.description });

  return (
    <RequireVisiblePage page={info.section}>
      <PageLayout>
        <PageHeader
          title={title}
          description={page?.description && <p>{page.description}</p>}
        />

        <Container className="pb-16 md:pb-20">
          {loading ? (
            <LoadingState label={`Loading ${info.many}…`} />
          ) : people.length === 0 ? (
            <p className="border-t border-line py-20 text-mist">
              No {info.many} to show yet.
            </p>
          ) : sections.length === 0 ? (
            <PersonRows people={people} />
          ) : (
            groupBySection(people, sections).map((group) => (
              <section
                key={group.id}
                className="grid gap-8 border-t border-line py-12 md:grid-cols-12 md:gap-16 md:py-16"
              >
                <h2 className="font-medium text-3xl md:text-4xl leading-tight md:col-span-4">
                  {group.title}
                </h2>
                <div className="md:col-span-8">
                  <PersonRows people={group.people} grouped />
                </div>
              </section>
            ))
          )}
        </Container>
      </PageLayout>
    </RequireVisiblePage>
  );
};

export default People;
