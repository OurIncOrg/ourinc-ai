import RefDetailClient from "./ref-detail-client.jsx";

export async function generateMetadata({ params }) {
  const { id } = await params;
  try {
    const res = await fetch(`http://localhost:3001/api/references?limit=200`);
    const data = await res.json();
    const item = (data.items || []).find((r) => String(r.id) === String(id));
    if (item) {
      return {
        title: item.title,
        description: item.description || `Skills referenced by ${item.domain}`,
        openGraph: {
          title: item.title,
          description: item.description,
          url: item.url,
        },
      };
    }
  } catch {}
  return { title: "Reference" };
}

export default async function RefDetailPage({ params }) {
  const { id } = await params;
  return <RefDetailClient id={id} />;
}
