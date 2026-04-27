import LandingClient from "./landing-client.jsx";

export const metadata = {
  title: "OurInc AI Skills — Expert AI Skills for Every Profession",
  description:
    "622 proven AI skills encoded as Claude instructions — engineering, marketing, finance, design, legal, and more. Browse, copy, and deploy in seconds. Free and open source.",
  openGraph: {
    title: "OurInc AI Skills — Expert AI Skills for Every Profession",
    description:
      "622 proven AI skills for every profession. Free, open source, and ready to deploy in seconds.",
  },
};

export default function HomePage() {
  return <LandingClient />;
}
