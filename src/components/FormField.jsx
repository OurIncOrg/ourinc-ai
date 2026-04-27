"use client";
import React from "react";
import { Check } from "lucide-react";

export default function FormField({ field, value, onChange }) {
  if (field.type === "text") {
    return (
      <label className="ff">
        <span className="ff-label">
          {field.label}
          {field.required && <span className="ff-req">*</span>}
        </span>
        <input
          className="ff-input"
          type="text"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      </label>
    );
  }

  if (field.type === "textarea") {
    return (
      <label className="ff">
        <span className="ff-label">
          {field.label}
          {field.required && <span className="ff-req">*</span>}
        </span>
        <textarea
          className="ff-input ff-textarea"
          rows={3}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder}
        />
      </label>
    );
  }

  if (field.type === "select") {
    return (
      <label className="ff">
        <span className="ff-label">
          {field.label}
          {field.required && <span className="ff-req">*</span>}
        </span>
        <select
          className="ff-input"
          value={value || field.default || ""}
          onChange={(e) => onChange(e.target.value)}
        >
          {field.options.map((o) => (
            <option key={o} value={o}>{o}</option>
          ))}
        </select>
      </label>
    );
  }

  if (field.type === "multi") {
    const arr = Array.isArray(value) ? value : (field.default || []);
    const toggle = (opt) => {
      const has = arr.includes(opt);
      onChange(has ? arr.filter((x) => x !== opt) : [...arr, opt]);
    };
    return (
      <div className="ff">
        <span className="ff-label">{field.label}</span>
        <div className="ff-chips">
          {field.options.map((o) => {
            const on = arr.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                className={`ff-chip ${on ? "is-on" : ""}`}
              >
                {on && <Check size={11} strokeWidth={2.5} />} {o}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return null;
}
