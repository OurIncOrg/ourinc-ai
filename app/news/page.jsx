import NewsClient from "./news-client.jsx";

export const metadata = {
  title: "AI News · OurInc",
  description: "Daily AI news summarized and filtered for MENA businesses — in English, Arabic, and French.",
};

export default function NewsPage() {
  return <NewsClient />;
}
