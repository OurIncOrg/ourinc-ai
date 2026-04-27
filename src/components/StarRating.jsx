"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { useApp } from "../lib/useApp.js";

export function StarDisplay({ avg = 0, count = 0, size = 13, showCount = true }) {
  const { t } = useApp();
  const filled = Math.round(avg);

  if (count === 0) {
    return (
      <span className="star-no-ratings">{t("rating.no_ratings")}</span>
    );
  }

  return (
    <span className="star-display">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          size={size}
          strokeWidth={1.5}
          className={i <= filled ? "star-filled" : "star-empty"}
        />
      ))}
      {showCount && (
        <span className="star-count">
          {avg.toFixed(1)} · {t("rating.ratings", { count, s: count === 1 ? "" : "s" })}
        </span>
      )}
    </span>
  );
}

export function StarRating({ skillName, size = 18 }) {
  const { t, user, ratings, myRatings, rateSkill } = useApp();
  const [hover, setHover] = useState(0);
  const [saving, setSaving] = useState(false);

  const stats    = ratings[skillName]    || { avg: 0, count: 0 };
  const myRating = myRatings[skillName]  || 0;
  const active   = hover || myRating;

  async function handleRate(star) {
    if (!user || saving) return;
    setSaving(true);
    try {
      const next = myRating === star ? 0 : star;
      await rateSkill(skillName, next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="star-rating-widget">
      <p className="star-widget-label">
        {user ? t("rating.rate_skill") : t("rating.login_to_rate")}
      </p>

      <div
        className={`star-interactive ${!user ? "star-locked" : ""}`}
        onMouseLeave={() => setHover(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`star-btn ${star <= active ? "star-btn-active" : ""}`}
            onMouseEnter={() => user && setHover(star)}
            onClick={() => handleRate(star)}
            disabled={!user || saving}
            aria-label={`Rate ${star} stars`}
          >
            <Star size={size} strokeWidth={1.5} />
          </button>
        ))}
      </div>

      {stats.count > 0 ? (
        <p className="star-widget-stats">
          {t("rating.avg", { avg: stats.avg.toFixed(1) })} ·{" "}
          {t("rating.ratings", { count: stats.count, s: stats.count === 1 ? "" : "s" })}
        </p>
      ) : (
        <p className="star-widget-stats">{t("rating.no_ratings")}</p>
      )}

      {user && myRating > 0 && (
        <button
          className="star-remove-btn"
          onClick={() => handleRate(myRating)}
          disabled={saving}
        >
          {t("rating.remove")}
        </button>
      )}
    </div>
  );
}
