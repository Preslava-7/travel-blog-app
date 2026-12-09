import { useState, type FormEvent } from "react";
import {
  Sparkles,
  MapPin,
  Wallet,
  Calendar,
  Sun,
  Sunset,
  Moon,
  AlertTriangle,
  Loader2,
  Plus,
  X,
} from "lucide-react";
import axios from "axios";
import { generateTripRecommendation } from "../api/aiApi";
import type { TripRecommendationResponse } from "../types/travel";

const SUGGESTED_PREFERENCES = [
  "Local Food",
  "Museums & History",
  "Nature & Hiking",
  "Architecture",
  "Budget-Friendly",
  "Nightlife",
];

export default function AiPlannerPage() {
  const [destination, setDestination] = useState("");
  const [budget, setBudget] = useState("");
  const [duration, setDuration] = useState<number>(3);
  const [preferences, setPreferences] = useState<string[]>(["Local Food"]);
  const [customPref, setCustomPref] = useState("");

  const [itinerary, setItinerary] = useState<TripRecommendationResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const togglePreference = (pref: string) => {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((item) => item !== pref) : [...prev, pref]
    );
  };

  const handleAddCustomPref = () => {
    const trimmed = customPref.trim();
    if (trimmed && !preferences.includes(trimmed)) {
      setPreferences((prev) => [...prev, trimmed]);
      setCustomPref("");
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!destination.trim() || !budget.trim()) {
      setError("Please fill in both destination and budget.");
      return;
    }

    if (duration < 1 || duration > 30) {
      setError("Duration must be between 1 and 30 days.");
      return;
    }

    setLoading(true);
    setItinerary(null);

    try {
      const result = await generateTripRecommendation({
        destination: destination.trim(),
        budget: budget.trim(),
        duration,
        preferences,
      });
      setItinerary(result);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 429) {
          setError("Rate limit reached (max 5 requests per minute). Please try again shortly.");
        } else if (err.response?.status === 403) {
          setError("You must be logged in to generate an AI itinerary.");
        } else {
          setError(
            err.response?.data?.message ||
              "Failed to generate itinerary. Please try again."
          );
        }
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">AI Trip Itinerary Planner</h1>
          <p className="text-sm text-slate-600">
            Generate a personalized day-by-day travel plan tailored to your budget and interests.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-3">
          <div>
            <label
              htmlFor="destination"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              <MapPin className="h-4 w-4 text-emerald-600" />
              Destination
            </label>
            <input
              id="destination"
              type="text"
              placeholder="e.g. Shanghai, China"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="budget"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              <Wallet className="h-4 w-4 text-emerald-600" />
              Total Budget
            </label>
            <input
              id="budget"
              type="text"
              placeholder="e.g. 900 EUR"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="duration"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"
            >
              <Calendar className="h-4 w-4 text-emerald-600" />
              Duration (1–30 days)
            </label>
            <input
              id="duration"
              type="number"
              min={1}
              max={30}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              required
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="mt-5">
          <span className="mb-2 block text-sm font-medium text-slate-700">
            Travel Preferences
          </span>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_PREFERENCES.map((pref) => {
              const active = preferences.includes(pref);
              return (
                <button
                  key={pref}
                  type="button"
                  onClick={() => togglePreference(pref)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {pref}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex max-w-md gap-2">
            <input
              type="text"
              placeholder="Add custom preference..."
              value={customPref}
              onChange={(e) => setCustomPref(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddCustomPref();
                }
              }}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddCustomPref}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700"
            >
              <Plus className="h-3.5 w-3.5" />
              Add
            </button>
          </div>

          {preferences.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {preferences.map((pref) => (
                <span
                  key={pref}
                  className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 ring-1 ring-emerald-200"
                >
                  {pref}
                  <button
                    type="button"
                    aria-label={`Remove ${pref}`}
                    onClick={() => togglePreference(pref)}
                    className="text-emerald-600 hover:text-emerald-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating Itinerary...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Itinerary
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div
          role="alert"
          className="mb-6 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {itinerary && (
        <div className="space-y-6">
          {itinerary.fallback && (
            <div className="flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
              <span>
                AI service is temporarily busy — showing a fallback template itinerary.
              </span>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {itinerary.destination}
                </h2>
                <p className="text-sm text-slate-500">
                  {itinerary.duration} {itinerary.duration === 1 ? "day" : "days"} • Budget:{" "}
                  <span className="font-medium text-slate-700">{itinerary.budget}</span>
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {itinerary.summary}
            </p>
          </div>

          <div className="relative space-y-6 pl-6 before:absolute before:bottom-2 before:left-2.5 before:top-2 before:w-0.5 before:bg-emerald-200">
            {itinerary.days.map((dayItem) => (
              <div
                key={dayItem.day}
                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <span className="absolute -left-6 top-6 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-600 text-[11px] font-bold text-white ring-4 ring-slate-50">
                  {dayItem.day}
                </span>

                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    Day {dayItem.day}: {dayItem.theme}
                  </h3>
                  {dayItem.estimatedCost && (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      Est. Cost: {dayItem.estimatedCost}
                    </span>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  <div className="rounded-xl bg-amber-50/60 p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-amber-800">
                      <Sun className="h-3.5 w-3.5" />
                      Morning
                    </div>
                    <p className="text-sm text-slate-700">{dayItem.morning}</p>
                  </div>

                  <div className="rounded-xl bg-sky-50/60 p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sky-800">
                      <Sunset className="h-3.5 w-3.5" />
                      Afternoon
                    </div>
                    <p className="text-sm text-slate-700">{dayItem.afternoon}</p>
                  </div>

                  <div className="rounded-xl bg-indigo-50/60 p-3.5">
                    <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-800">
                      <Moon className="h-3.5 w-3.5" />
                      Evening
                    </div>
                    <p className="text-sm text-slate-700">{dayItem.evening}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}