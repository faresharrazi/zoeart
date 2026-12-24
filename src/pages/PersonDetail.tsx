import { useParams } from "react-router-dom";
import ArtworkCard from "@/components/ArtworkCard";
import ImageWithFallback from "@/components/ImageWithFallback";
import {
  BackLink,
  Container,
  LoadingState,
  NotFoundState,
  PageLayout,
} from "@/components/PageLayout";
import SocialLinks from "@/components/SocialLinks";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/hooks/useSeo";
import { apiClient } from "@/lib/apiClient";
import { imageUrl } from "@/lib/images";
import { PERSON_TYPES } from "@/lib/people";
import type { PersonType } from "@/types/api";

// Social preview images: 1200x630, cropped to fill
const shareImage = (url: string | null | undefined) =>
  url ? imageUrl(url, { width: 1200, height: 630, crop: "fill" }) : null;

/** The page of one artist or board member. */
const PersonDetail = ({ type }: { type: PersonType }) => {
  const info = PERSON_TYPES[type];
  const { slug = "" } = useParams<{ slug: string }>();
  const { data, loading } = useApi(async () => {
    const person = await apiClient.getPerson(type, slug);
    // Only artists have works
    const artworks =
      type === "artist"
        ? await apiClient.getArtworks({ artist: person.id })
        : [];
    return { person, artworks };
  }, [type, slug]);
  const seoPerson = data?.person;
  useSeo({
    title: seoPerson?.name || (loading ? undefined : `${info.label} Not Found`),
    description:
      seoPerson?.bio ||
      (seoPerson &&
        `${seoPerson.name}${seoPerson.specialty ? `, ${seoPerson.specialty}` : ""}`),
    image: shareImage(seoPerson?.profile_image),
    type: "profile",
    noIndex: !loading && !seoPerson,
    jsonLd: seoPerson && {
      "@context": "https://schema.org",
      "@type": "Person",
      name: seoPerson.name,
      description: seoPerson.bio || undefined,
      jobTitle: seoPerson.specialty || undefined,
      image: seoPerson.profile_image || undefined,
    },
  });

  if (loading) {
    return (
      <PageLayout>
        <LoadingState label={`Loading ${info.one}…`} />
      </PageLayout>
    );
  }

  if (!data) {
    return (
      <PageLayout>
        <NotFoundState
          title={`${info.label} not found`}
          message={`The ${info.one} you're looking for doesn't exist or has been removed.`}
          backTo={`/${info.section}`}
          backLabel={`All ${info.many}`}
        />
      </PageLayout>
    );
  }

  const { person, artworks } = data;
  const name = person.name.trim();

  return (
    <PageLayout>
      <Container className="grid gap-12 py-12 md:py-20 md:grid-cols-12 md:gap-16">
        <div className="md:col-span-5">
          <ImageWithFallback
            src={imageUrl(person.profile_image, {
              width: 900,
              height: 1125,
              crop: "fill",
            })}
            alt={`Portrait of ${name}`}
            className="w-full aspect-[4/5] object-cover bg-sand"
            fallback={
              <div className="w-full aspect-[4/5] bg-sand flex items-center justify-center">
                <span className="text-8xl text-mist" aria-hidden="true">
                  {name.charAt(0)}
                </span>
              </div>
            }
          />
        </div>

        <div className="md:col-span-7 space-y-8 md:pt-4">
          <BackLink to={`/${info.section}`}>All {info.many}</BackLink>
          <div className="space-y-4">
            {person.specialty && (
              <p className="eyebrow text-mist">{person.specialty}</p>
            )}
            <h1 className="font-medium text-5xl md:text-7xl leading-[1.02]">
              {name}
            </h1>
          </div>
          {person.bio && (
            <p className="max-w-2xl text-lg leading-relaxed text-stone whitespace-pre-line">
              {person.bio.trim()}
            </p>
          )}
          <SocialLinks links={person.social_media} ownerName={name} />
        </div>
      </Container>

      {artworks.length > 0 && (
        <Container as="section" className="pb-16 md:pb-20">
          <div className="border-t border-line pt-10">
            <h2 className="font-medium text-3xl md:text-4xl mb-10">Works</h2>
            <div className="grid grid-cols-1 gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {artworks.map((artwork) => (
                <ArtworkCard key={artwork.id} artwork={artwork} />
              ))}
            </div>
          </div>
        </Container>
      )}
    </PageLayout>
  );
};

export default PersonDetail;
