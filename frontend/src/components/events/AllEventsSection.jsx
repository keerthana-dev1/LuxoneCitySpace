import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { HiOutlineChevronDown } from "react-icons/hi";
import Eventscard from "./Eventscard";
import { fetchAllEvents, normalizeBackendEvents } from "../../api/eventsApi";
import { useLocationContext } from "../home/LocationContext";
import { extractCityName, matchesCityLocation } from "../../utils/location";
import "./AllEventsSection.css";

const normalizeCategorySlug = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const AllEventsSection = ({ location: propLocation, selectedCategory = "" }) => {
  const { selectedLocation, detectedLocation } = useLocationContext?.() || {};
  const rawLocation = propLocation || selectedLocation || detectedLocation;
  const activeCity = extractCityName(rawLocation || "Chennai", "Chennai");

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        setLoading(true);
        const backendEvents = await fetchAllEvents();
        const normalized = normalizeBackendEvents(backendEvents);
        const cityEvents = normalized
          .filter((event) =>
            matchesCityLocation(event.eventLocation || event.location, activeCity)
          )
          .sort((first, second) => (first.featuredOrder ?? 999) - (second.featuredOrder ?? 999));
        setEvents(cityEvents);
      } catch (error) {
        console.error("Error loading all events:", error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, [activeCity]);

  const targetCategorySlug = normalizeCategorySlug(selectedCategory);
  const filteredEvents = targetCategorySlug
    ? events.filter((event) => {
        const catSlug = normalizeCategorySlug(event?.category || event?.categoryName || "");
        const subSlug = normalizeCategorySlug(event?.subcategory || event?.subcategoryName || "");
        return catSlug === targetCategorySlug || subSlug === targetCategorySlug;
      })
    : events;
  const visibleEvents = filteredEvents.slice(0, visibleCount);
  const hasMoreEvents = visibleCount < filteredEvents.length;

  return (
    <section className="all-events-section" aria-labelledby="all-events-heading">
      <div className="section-header all-events-header-row">
        <h2 className="events-heading" id="all-events-heading">All Events</h2>
        <Link to="/events/all" className="events-see-all-btn">
          See All
        </Link>
      </div>

      {loading ? (
        <p className="all-events-message">Loading events...</p>
      ) : filteredEvents.length ? (
        <>
          <div className="all-events-grid card-grid">
            {visibleEvents.map((event) => (
              <Eventscard
                key={event.id}
                {...event}
                type="event"
                showImage={true}
              />
            ))}
          </div>

          {hasMoreEvents && (
            <div className="all-events-load-more-wrap">
              <button
                type="button"
                className="all-events-load-more"
                onClick={() => setVisibleCount((count) => Math.min(count + 5, filteredEvents.length))}
              >
                <span>More to Discover</span>
                <HiOutlineChevronDown aria-hidden="true" />
              </button>
            </div>
          )}
        </>
      ) : (
        <p className="all-events-message">
          {targetCategorySlug
            ? `No matching events found${activeCity ? ` in ${activeCity}` : ""}.`
            : activeCity
              ? `No events found in ${activeCity}.`
              : "No events found right now."}
        </p>
      )}
    </section>
  );
};

export default AllEventsSection;
