"use client";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Timestamp } from "firebase/firestore";
type Presentation = {
  id: string;
  title: string;
  description: string;
  tags: string[];
  previewImage: string;
  slideUrl: string;
  slideCount: number;
  views: number;
  createdAt:Timestamp | null;
};

export default function Home() {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  // State
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState("All");
  const [slideFilter, setSlideFilter] = useState("Any");
  const [sortBy, setSortBy] = useState("Default");
  const [currentPage, setCurrentPage] = useState(1);

const cardsPerPage = 4;
useEffect(() => {
  const fetchSlides = async () => {
    const snapshot = await getDocs(collection(db, "slides"));

    const slides = snapshot.docs.map((doc) => {
  const data = doc.data();

  return {
    id: doc.id,
    title: data.title ?? "",
    description: data.description ?? "",
    tags: data.tags ?? [],
    previewImage: data.previewImage ?? "",
    slideUrl: data.slideUrl ?? "",
    slideCount: Number(data.slideCount ?? 0),
    views: Number(data.views ?? 0),
  createdAt: data.createdAt instanceof Timestamp ? data.createdAt : null,
  };
});
setPresentations(slides);
  };

  fetchSlides();
}, []);
useEffect(() => {
  setCurrentPage(1);
}, [search, selectedTag, slideFilter, sortBy]);
  // Generate tag list automatically
 const tags = [
  "All",
  ...Array.from(
    new Set(
      presentations
        .flatMap((item) => item.tags ?? [])
        .filter((tag) => tag && tag.trim() !== "")
    )
  ),
];

  // Filter + Sort
  const filteredPresentations = presentations
    .filter((item) => {
      const query = search.toLowerCase();
const matchesSearch =
  (item.title ?? "").toLowerCase().includes(query) ||
  (item.description ?? "").toLowerCase().includes(query) ||
  (item.tags ?? []).some((tag) =>
    (tag ?? "").toLowerCase().includes(query)
  );
      
      const matchesTag =
  selectedTag === "All" ||
  (item.tags ?? []).includes(selectedTag);

      const matchesSlideCount =
        slideFilter === "Any" ||
        (slideFilter === "1-10" &&
          item.slideCount >= 1 &&
          item.slideCount <= 10) ||
        (slideFilter === "10-20" &&
          item.slideCount > 10 &&
          item.slideCount <= 20) ||
        (slideFilter === "20+" &&
          item.slideCount > 20);

      return matchesSearch && matchesTag && matchesSlideCount;
    })
    .sort((a, b) => {
      if (sortBy === "Most Viewed") {
        return b.views - a.views;
      }

      if (sortBy === "Newest") {
  return (
    (b.createdAt?.toMillis() ?? 0) -
    (a.createdAt?.toMillis() ?? 0)
  );
}

      return 0;
    });
    const totalPages = Math.ceil(
  filteredPresentations.length / cardsPerPage
);
const startIndex = (currentPage - 1) * cardsPerPage;

const currentCards = filteredPresentations.slice(
  startIndex,
  startIndex + cardsPerPage
);

  // Reset all filters
  const handleReset = () => {
  setSearch("");
  setSelectedTag("All");
  setSlideFilter("Any");
  setSortBy("Default");
  setCurrentPage(1);
};

  return (
    <main className="min-h-screen bg-slate-100">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-blue-600 px-8 py-4 text-white">
        <h1 className="text-4xl font-bold">Slideshowcase</h1>

        <div className="flex gap-4">
  <Link href="/login">
    <button className="rounded-lg bg-white px-4 py-2 font-semibold text-blue-600">
      Login
    </button>
  </Link>

  <button
    onClick={() => signOut(auth)}
    className="rounded-lg bg-red-500 px-4 py-2 font-semibold text-white"
  >
    Logout
  </button>

  <Link href="/upload">
    <button className="rounded-lg bg-green-500 px-4 py-2 font-semibold">
      Upload
    </button>
  </Link>
</div>
      </nav>

      {/* Hero */}
      <section className="px-8 py-10 text-center">
        <h2 className="text-5xl font-bold text-slate-800">
          Discover Amazing Case Presentations
        </h2>

        <p className="mt-4 text-slate-600 text-xl">
          Browse, upload, and share presentations from talented minds across the globe!
        </p>
      </section>

      {/* Filters */}
      <section className="flex flex-wrap items-center justify-center gap-4 px-8 py-4 text-black">
        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="rounded-lg border px-3 py-2"
        >
          <option value="Default">Sort: Default</option>
          <option value="Newest">Sort: Newest</option>
          <option value="Most Viewed">Sort: Most Viewed</option>
        </select>

        {/* Slide Count */}
        <select
          value={slideFilter}
          onChange={(e) => setSlideFilter(e.target.value)}
          className="rounded-lg border px-3 py-2"
        >
          <option value="Any">Slide Count: Any</option>
          <option value="1-10">Slide Count: 1-10</option>
          <option value="10-20">Slide Count: 10-20</option>
          <option value="20+">Slide Count: 20+</option>
        </select>

        {/* Tags */}
        <select
          value={selectedTag}
          onChange={(e) => setSelectedTag(e.target.value)}
          className="rounded-lg border px-3 py-2"
        >
         {tags.map((tag) => (
  <option key={`tag-${tag}`} value={tag}>
    {tag}
  </option>
))}
        </select>

        {/* Search */}
        <input
          type="text"
          placeholder="Search presentations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-72 rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
        />

        {/* Reset */}
        <button
          onClick={handleReset}
          className="rounded-lg bg-blue-400 px-4 py-2 text-white hover:bg-amber-400"
        >
          Reset
        </button>
      </section>

      {/* Cards */}
      <section className="grid gap-6 px-8 pb-10 md:grid-cols-2 lg:grid-cols-4">
        {filteredPresentations.length === 0 ? (
          <p className="col-span-full text-center text-slate-500">
            No presentations found.
          </p>
        ) : (
         currentCards.map((item) => (
            <Link key={item.id} href={`/presentation/${item.id}`}>
            <div
              className="rounded-2xl bg-white p-4 shadow-md transition hover:shadow-lg"
            >
              <img
  src={item.previewImage?.trim() ? item.previewImage : "/placeholder.png"}
  alt={item.title}
  className="h-40 w-full rounded-xl object-cover"
/>

              <h3 className="mt-4 text-xl font-semibold text-slate-800">
                {item.title}
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                {item.description}
              </p>

              <div className="mt-3 flex justify-between text-sm text-slate-500">
                <span>{item.slideCount} slides</span>
                <span>{item.views.toLocaleString()} views</span>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
             {(item.tags ?? []).map((tag) => (
                  <span
                      key={`${item.id}-${tag}`}
                    className="rounded-full bg-blue-100 px-3 py-1 text-sm text-blue-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            </Link>
          ))
        )}
      </section>
      <div className="flex items-center justify-center gap-4 pb-10">
  <button
    onClick={() => setCurrentPage((prev) => prev - 1)}
    disabled={currentPage === 1}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:bg-gray-400"
  >
    Previous
  </button>

  <span className="font-medium text-black">
    Page {currentPage} of {totalPages || 1}
  </span>

  <button
    onClick={() => setCurrentPage((prev) => prev + 1)}
    disabled={currentPage === totalPages || totalPages === 0}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:bg-gray-400"
  >
    Next
  </button>
</div>
    </main>
  );
}