"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

export function WriteReviewForm({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-medium"
      >
        Write a review
      </button>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (rating < 1) return setError("Please choose a star rating.");
    if (comment.trim().length < 10) return setError("Please write at least 10 characters.");

    setBusy(true);
    try {
      const res = await fetch("/api/v1/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, rating, title: title.trim() || undefined, comment: comment.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Could not submit review");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mt-4 space-y-3 border-t border-neutral-100 pt-4">
      <div>
        <span className="block text-xs font-semibold text-neutral-700 mb-1">Your rating</span>
        <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onClick={() => setRating(n)}
              onMouseEnter={() => setHover(n)}
              className="p-0.5"
            >
              <Star
                className={`w-6 h-6 ${(hover || rating) >= n ? "fill-amber-400 text-amber-400" : "text-neutral-300"}`}
              />
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1" htmlFor={`title-${bookingId}`}>
          Title (optional)
        </label>
        <input
          id={`title-${bookingId}`}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={100}
          className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm"
          placeholder="e.g. Lovely sea view and friendly staff"
        />
      </div>
      <div>
        <label className="block text-xs font-semibold text-neutral-700 mb-1" htmlFor={`comment-${bookingId}`}>
          Your review
        </label>
        <textarea
          id={`comment-${bookingId}`}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          maxLength={1000}
          rows={4}
          className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm"
          placeholder="Tell other travellers about your stay"
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-lg text-sm font-medium"
        >
          {busy ? "Submitting…" : "Submit review"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-neutral-600">
          Cancel
        </button>
      </div>
    </form>
  );
}
