import BlogHomeClient from "./blog-home-client.jsx";

export const metadata = {
  title: "Blog",
  description:
    "Tutorials, case studies, and deep dives on using AI skills for professional work — engineering, marketing, finance, and more.",
  openGraph: {
    title: "OurInc AI Skills Blog",
    description: "Insights on AI skills, tools, and professional productivity.",
  },
};

export default function BlogPage() {
  return <BlogHomeClient />;
}
