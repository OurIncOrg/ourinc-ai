import RefsClient from "./refs-client.jsx";

export const metadata = {
  title: "Skills in the Wild",
  description:
    "External articles, resources, and community sightings that reference skills from the OurInc catalog. Spot a skill in the wild? Add it here.",
  openGraph: {
    title: "Skills in the Wild | OurInc AI Skills",
    description: "Community-curated external resources referencing AI skills.",
  },
};

export default function ReferencesPage() {
  return <RefsClient />;
}
