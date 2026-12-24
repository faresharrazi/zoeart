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
import type { PersonType } from "@/types/api";

/** The Artists and Board pages. */
const People = ({ type }: { type: PersonType }) => {
  const info = PERSON_TYPES[type];
  const { pageData } = usePageDataFromDB();
  const page = pageData[info.section];
  const { data: people = [], loading } = useApi(
    () => apiClient.getPeople(type),
    [type]
  );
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
          ) : (
            <ul className="border-t border-line">
              {people.map((person) => (
                <li
                  key={person.id}
                  className="group relative flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 border-b border-line py-7"
                >
                  <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
                    <h2 className="font-medium text-3xl md:text-4xl">
                      {/* The link covers the whole row; social links sit above it */}
                      <Link
                        to={personPath(person)}
                        className="after:absolute after:inset-0 group-hover:underline underline-offset-[6px] decoration-1 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-ink"
                      >
                        {person.name.trim()}
                      </Link>
                    </h2>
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
          )}
        </Container>
      </PageLayout>
    </RequireVisiblePage>
  );
};

export default People;
