import AboutClient from "./about-client.jsx";

export const metadata = {
  title: "About",
  description:
    "OurInc AI Skills is a free, open-source catalog of 622+ proven AI skill files — structured Claude instructions organized by profession. Learn how it works, who it's for, and how to contribute.",
  openGraph: {
    title: "About OurInc AI Skills",
    description:
      "A free, open-source catalog of 622 proven AI skills for every profession — engineering, marketing, finance, legal, design, and more.",
  },
};

export default function AboutPage() {
  return <AboutClient />;
}
