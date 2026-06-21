"use client";

import { useState } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
export default function UploadPage() {
  const [title, setTitle] = useState("");
const [description, setDescription] = useState("");
const [tags, setTags] = useState("");
const [slideUrl, setSlideUrl] = useState("");
const [previewImage, setPreviewImage] = useState("");
const handleUpload = async (e: React.FormEvent) => {
  e.preventDefault();

  const user = auth.currentUser;

  if (!user) {
    alert("Please log in first");
    return;
  }

  try {
    await addDoc(collection(db, "slides"), {
  title: title.trim(),
  description: description.trim(),
  tags: tags.split(",").map((tag) => tag.trim()),

  slideUrl: slideUrl.trim(),
  previewImage: previewImage.trim(),

  // FIXED
  slideCount: 1,   // since you only upload 1 file/link
  views: 0,

  uploadedBy: user.uid,
  createdAt: serverTimestamp(),
});

    alert("Presentation uploaded successfully!");
  } catch (error) {
    console.error(error);
    alert("Upload failed");
  }
};
return (
    <main className="min-h-screen bg-slate-100 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-3xl font-bold text-slate-800 text-center">
          Upload Presentation
        </h1>

        <p className="mt-2 text-slate-600 text-center">
          Share your case competition deck with the community
        </p>

        <form className="mt-8 space-y-5" onSubmit={handleUpload}>
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Title
            </label>

            <input
  type="text"
  value={title}
  onChange={(e) => setTitle(e.target.value)}
  placeholder="Enter presentation title"
  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-black"
/>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
  rows={4}
  value={description}
  onChange={(e) => setDescription(e.target.value)}
  placeholder="Describe your presentation"
  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-black"
/>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Tags
            </label>

<input
  type="text"
  value={tags}
  onChange={(e) => setTags(e.target.value)}
  placeholder="Example: Strategy, Marketing"
  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-black"
  />
          </div>
<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Slide URL
  </label>

  <input
  type="url"
  value={slideUrl}
  onChange={(e) => setSlideUrl(e.target.value)}
  placeholder="Paste PDF or PPT link"
  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-black"
/>
</div>

<div>
  <label className="mb-2 block text-sm font-medium text-slate-700">
    Preview Image URL
  </label>

  <input
  type="url"
  value={previewImage}
  onChange={(e) => setPreviewImage(e.target.value)}
  placeholder="Paste preview image link"
  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 text-black"
  />
</div>
          

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-green-600"
          >
            Upload 
          </button>
        </form>
      </div>
    </main>
  );
}