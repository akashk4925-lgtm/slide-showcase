"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { doc, getDoc, updateDoc, increment } from "firebase/firestore";
import { db } from "@/lib/firebase";



type Presentation = {
  title: string;
  description: string;
  tags: string[];
  previewImage: string;
  slideUrl: string;
  slideCount: number;
  views: number;
};

export default function PresentationPage() {
  const params = useParams();
  const id = params.id as string;

  const [presentation, setPresentation] =
    useState<Presentation | null>(null);
useEffect(() => {
  const run = async () => {
    const docRef = doc(db, "slides", id);

    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data() as Presentation;

      // update UI immediately
     setPresentation({
  title: data.title ?? "",
  description: data.description ?? "",
  tags: data.tags ?? [],
  previewImage: data.previewImage ?? "",
  slideUrl: data.slideUrl ?? "",
  slideCount: data.slideCount ?? 0,
  views: data.views ?? 0,
});

      // increment views in background
     const hasViewed = sessionStorage.getItem(`viewed-${id}`);

if (!hasViewed) {
  updateDoc(docRef, {
    views: increment(1),
  });
  sessionStorage.setItem(`viewed-${id}`, "true");
}
    }
  };

  if (id) run();
}, [id]);
  

  

  if (!presentation) {
    return (
      <main className="p-8">
        <h1 className="text-2xl font-bold text-black">
          Presentation not found
        </h1>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-100 p-8">
      <div className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-lg">
        {presentation.previewImage && (
          <img
            src={presentation.previewImage}
            alt={presentation.title}
            className="h-96 w-full rounded-xl object-cover"
          />
        )}

        <h1 className="mt-6 text-4xl font-bold text-black">
          {presentation.title}
        </h1>

        <div className="mt-4 flex gap-6 text-slate-600">
          <span>{presentation.slideCount} slides</span>
          <span>{presentation.views.toLocaleString()} views</span>
        </div>

        <p className="mt-6 text-lg text-gray-600">
          {presentation.description}
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {presentation.tags?.map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-blue-100 px-3 py-1 text-blue-700"
            >
              {tag}
            </span>
          ))}
        </div>

        <a
          href={presentation.slideUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          View Presentation
        </a>
      </div>
    </main>
  );
}