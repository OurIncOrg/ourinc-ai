import StatsClient from "./stats-client.jsx";

export const metadata = {
  title: "Analytics",
  description:
    "Real-time engagement analytics across all skills — most viewed, most copied, most run, and most downloaded skills in the catalog.",
  openGraph: {
    title: "Skills Analytics | OurInc AI Skills",
    description: "See which AI skills are trending — views, copies, runs, and downloads.",
  },
};

export default function AnalyticsPage() {
  return <StatsClient />;
}
