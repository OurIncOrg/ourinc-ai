"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ReferenceDetail from "../../../src/components/ReferenceDetail.jsx";
import { skillUrl } from "../../../src/lib/slugs.js";

export default function RefDetailClient({ id }) {
  const router = useRouter();
  const [refData, setRefData] = useState(null);

  useEffect(() => {
    fetch(`/api/references?id=${id}`)
      .then((r) => r.json())
      .then((data) => {
        const item = Array.isArray(data.items)
          ? data.items.find((r) => String(r.id) === String(id))
          : null;
        setRefData(item || null);
      })
      .catch(() => setRefData(null));
  }, [id]);

  if (!refData) {
    return (
      <div style={{ padding: "80px 40px", textAlign: "center" }}>
        <p>Loading…</p>
      </div>
    );
  }

  return (
    <ReferenceDetail
      refData={refData}
      onBack={() => router.push("/references")}
      onSkill={(skill) => router.push(skillUrl(skill))}
    />
  );
}
