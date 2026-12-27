"use client";

import { uploadPhotoForm } from "@/lib/upload-photo-form";
import React, { useState } from "react";
import Image from "next/image";
import { RoomGallery } from "@/features/rooms/components/room-gallery";
import { storedPhoto } from "@/lib/room-photos";
import {
  Plus,
  Trash2,
  Edit2,
  Users,
  Maximize2,
  Bed,
  DollarSign,
  Search,
  CheckCircle,
  AlertCircle,
  X,
  Layers,
  ChevronRight,
  UploadCloud,
  ImageIcon,
  Camera,
  ExternalLink,
  Check,
} from "lucide-react";

export interface RoomTypeData {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number | string;
  maxAdults: number;
  maxChildren: number;
  sizeSqM?: number | null;
  bedType?: string | null;
  imageUrl?: string | null;
  rooms?: {
    id: string;
    roomNumber: string;
    images: { id: string; imageUrl: string }[];
  }[];
  createdAt?: string;
}

interface RoomTypesManagementProps {
  initialRoomTypes: RoomTypeData[];
}

export const RoomTypesManagement: React.FC<RoomTypesManagementProps> = ({
  initialRoomTypes,
}) => {
  const [roomTypes, setRoomTypes] = useState<RoomTypeData[]>(initialRoomTypes);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // null = creating a new room type, otherwise the room type being edited
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [basePrice, setBasePrice] = useState("");
  const [maxAdults, setMaxAdults] = useState("2");
  const [maxChildren, setMaxChildren] = useState("1");
  const [sizeSqM, setSizeSqM] = useState("");
  const [bedType, setBedType] = useState("1 King Bed");
  const [imageUrl, setImageUrl] = useState("");

  // Auto-generate slug when name changes
  const handleNameChange = (val: string) => {
    setName(val);
    if (editingId) return; // keep the existing website address when editing
    const generatedSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");
    setSlug(generatedSlug);
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setSlug("");
    setDescription("");
    setBasePrice("");
    setMaxAdults("2");
    setMaxChildren("1");
    setSizeSqM("");
    setBedType("1 King Bed");
    setImageUrl("");
    setErrorMessage("");
  };

  // Handle local file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMessage("");

    try {
      const formData = await uploadPhotoForm(file);

      const res = await fetch("/api/v1/upload/image", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload image");
      }

      setImageUrl(data.url);
      setSuccessMessage("Save the room type to publish this photo.");
      setTimeout(() => setSuccessMessage(""), 4000);
    } catch (err: any) {
      setErrorMessage("File upload error: " + err.message);
    } finally {
      setIsUploading(false);
    }
  };

  const openEdit = (rt: RoomTypeData) => {
    setEditingId(rt.id);
    setName(rt.name);
    setSlug(rt.slug);
    setDescription(rt.description);
    setBasePrice(String(rt.basePrice));
    setMaxAdults(String(rt.maxAdults));
    setMaxChildren(String(rt.maxChildren));
    setSizeSqM(rt.sizeSqM ? String(rt.sizeSqM) : "");
    setBedType(rt.bedType || "");
    setImageUrl(rt.imageUrl || "");
    setErrorMessage("");
    setModalOpen(true);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/v1/admin/room-types", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          name,
          slug,
          description,
          basePrice: Number(basePrice),
          maxAdults: Number(maxAdults),
          maxChildren: Number(maxChildren),
          sizeSqM: sizeSqM ? Number(sizeSqM) : null,
          bedType,
          imageUrl,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || (editingId ? "Failed to update room type" : "Failed to create room type"));
      }

      if (editingId) {
        setRoomTypes(roomTypes.map((rt) => (rt.id === editingId ? data.data : rt)));
        setSuccessMessage(`Room Type "${data.data.name}" updated.`);
      } else {
        setRoomTypes([data.data, ...roomTypes]);
        setSuccessMessage(`Room Type "${data.data.name}" created successfully!`);
      }
      resetForm();
      setModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, typeName: string) => {
    if (!window.confirm(`Are you sure you want to delete room type "${typeName}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/room-types?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.error || "Failed to delete room type");
        return;
      }

      setRoomTypes(roomTypes.filter((rt) => rt.id !== id));
      setSuccessMessage(`Room type "${typeName}" removed.`);
    } catch (err: any) {
      alert("Error deleting room type: " + err.message);
    }
  };

  const filtered = roomTypes.filter(
    (rt) =>
      rt.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rt.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Room Types Management
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 1
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Define accommodation tiers, standard base prices, dimensions, and guest occupancy limits.
          </p>
        </div>

        <button
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-2xl bg-brand-600 hover:bg-brand-700 active:scale-95 text-white text-xs font-bold uppercase tracking-wider shadow-md transition-all self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Create Room Type</span>
        </button>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center justify-between text-xs text-emerald-800 animate-in fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMessage}</span>
          </div>
          <button
            onClick={() => setSuccessMessage("")}
            className="text-emerald-500 hover:text-emerald-800 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. Search & Overview Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200/90 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search room types by name or slug..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-xs text-neutral-900 bg-neutral-50/50"
          />
        </div>

        <div className="flex items-center space-x-4 text-neutral-500">
          <span>
            Total Defined Categories:{" "}
            <strong className="text-neutral-900 font-bold">{roomTypes.length}</strong>
          </span>
        </div>
      </div>

      {/* 3. Room Types Cards Stack */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((rt) => {
            const assignedRooms = rt.rooms?.length || 0;
            const roomsWithPhotos = rt.rooms?.filter((room) => room.images.length > 0) ?? [];
            const cardImg = rt.imageUrl || roomsWithPhotos[0]?.images[0]?.imageUrl || "/images/room-placeholder.svg";

            return (
              <div
                key={rt.id}
                className="bg-white rounded-2xl border border-neutral-200/90 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
              >
                {/* Photo Header */}
                <div className="h-40 relative bg-neutral-100 overflow-hidden">
                  <Image
                    src={cardImg}
                    unoptimized={storedPhoto.test(cardImg)}
                    sizes="(max-width: 768px) 100vw, 33vw"
                    alt={rt.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/35" />
                  <div className="absolute top-3 left-3 bg-black/60 text-white px-2.5 py-1 rounded-lg text-[10px] font-mono">
                    /{rt.slug}
                  </div>
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    <button
                      onClick={() => openEdit(rt)}
                      className="p-1.5 rounded-lg bg-white/90 hover:bg-white text-neutral-800 transition"
                      title="Edit room type"
                      aria-label={`Edit ${rt.name}`}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(rt.id, rt.name)}
                      className="p-1.5 rounded-lg bg-black/50 hover:bg-red-600 text-white transition"
                      title="Delete category"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-lg font-bold text-white drop-shadow-sm">
                      {rt.name}
                    </h3>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                    {rt.description}
                  </p>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] text-neutral-700 font-medium">
                    <div className="bg-neutral-50 border border-neutral-200/60 p-2.5 rounded-xl flex items-center space-x-2">
                      <Bed className="w-3.5 h-3.5 text-brand-600" />
                      <span className="truncate">{rt.bedType || "1 King Bed"}</span>
                    </div>

                    <div className="bg-neutral-50 border border-neutral-200/60 p-2.5 rounded-xl flex items-center space-x-2">
                      <Maximize2 className="w-3.5 h-3.5 text-brand-600" />
                      <span>{rt.sizeSqM ? `${rt.sizeSqM} m²` : "Spacious"}</span>
                    </div>

                    <div className="bg-neutral-50 border border-neutral-200/60 p-2.5 rounded-xl flex items-center space-x-2">
                      <Users className="w-3.5 h-3.5 text-brand-600" />
                      <span>
                        Max {rt.maxAdults}A • {rt.maxChildren}C
                      </span>
                    </div>

                    <div className="bg-neutral-50 border border-neutral-200/60 p-2.5 rounded-xl flex items-center space-x-2">
                      <Layers className="w-3.5 h-3.5 text-brand-600" />
                      <span>{assignedRooms} Physical Rooms</span>
                    </div>
                  </div>

                  {roomsWithPhotos.length > 0 && (
                    <details className="rounded-xl border border-neutral-200 px-3 py-2">
                      <summary className="cursor-pointer text-xs font-semibold text-neutral-800">
                        Room photos
                      </summary>
                      <div className="mt-3 space-y-3">
                        {roomsWithPhotos.map((room) => (
                          <div key={room.id}>
                            <p className="mb-1 text-xs font-medium text-neutral-700">Room {room.roomNumber}</p>
                            <div className="overflow-hidden rounded-lg">
                              <RoomGallery
                                compact
                                name={`Room ${room.roomNumber}`}
                                cover={room.images[0].imageUrl}
                                photos={room.images.map((photo) => photo.imageUrl)}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}

                  {/* Pricing & Footer */}
                  <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
                        Base Rate
                      </p>
                      <p className="text-xl font-bold text-neutral-900">
                        ${Number(rt.basePrice).toLocaleString()}
                        <span className="text-[10px] font-sans font-normal text-neutral-500">
                          /night
                        </span>
                      </p>
                    </div>

                    <a
                      href={`/rooms/${rt.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-bold text-brand-700 hover:underline inline-flex items-center space-x-1"
                    >
                      <span>Preview ↗</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-200 p-12 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-brand-600/10 text-brand-600 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-bold text-neutral-900">
            No Room Types Defined Yet
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto font-light leading-relaxed">
            Room Types represent your accommodation categories (e.g. Deluxe Oceanfront Suite, Presidential Villa). Create your first category to get started.
          </p>
          <button
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
            className="px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold uppercase tracking-wider shadow-md transition"
          >
            + Create First Room Type
          </button>
        </div>
      )}

      {/* 4. "+ Create Room Type" Interactive Modal with Photo Upload */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 sm:p-8 shadow-sm border border-neutral-200 space-y-5 animate-in zoom-in-95 duration-200 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
              <div>
                <h3 className="text-xl font-bold text-neutral-900">
                  {editingId ? "Edit Room Type" : "New Room Type"}
                </h3>
                <p className="text-xs text-neutral-500 font-light mt-0.5">
                  This category will be available for physical room allocation and customer browsing.
                </p>
              </div>
              <button
                onClick={() => setModalOpen(false)}
                className="p-2 text-neutral-400 hover:text-neutral-800 rounded-xl hover:bg-neutral-100 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMessage && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 flex items-start space-x-2 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4 text-xs">
              {/* Room Name */}
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Room Type Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="e.g. Deluxe Oceanfront Suite"
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                />
              </div>

              {/* URL Slug */}
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Website address{editingId ? " (cannot be changed)" : " (auto-generated)"}
                </label>
                <input
                  type="text"
                  required
                  readOnly={!!editingId}
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="deluxe-oceanfront-suite"
                  className="w-full px-4 py-2 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-600 font-mono bg-neutral-50/50 text-[11px]"
                />
              </div>

              {/* PHOTO UPLOAD SECTION (NEW & PROMINENT) */}
              <div className="bg-neutral-50/80 p-4 rounded-2xl border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-neutral-800 flex items-center space-x-1.5">
                    <Camera className="w-4 h-4 text-brand-600" />
                    <span>Room Photo / Cover Image *</span>
                  </label>
                  <span className="text-[10px] text-brand-700 font-bold bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                    Guest Website Display
                  </span>
                </div>

                <div className="flex items-center space-x-3">
                  {/* Thumbnail Preview */}
                  <div className="w-20 h-16 rounded-xl border-2 border-neutral-200 overflow-hidden relative shrink-0 bg-white shadow-sm">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        unoptimized={storedPhoto.test(imageUrl)}
                        alt="Preview"
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                    )}
                  </div>

                  {/* Upload from PC File Button */}
                  <div className="flex-1">
                    <label className="cursor-pointer inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl bg-white border border-neutral-200 hover:border-brand-600 hover:bg-neutral-50 text-neutral-800 font-bold transition shadow-sm w-full justify-center">
                      <UploadCloud className="w-4 h-4 text-brand-600" />
                      <span>
                        {isUploading ? "Uploading Image..." : "Upload photo"}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/jpg"
                        onChange={handleFileUpload}
                        className="sr-only"
                        disabled={isUploading}
                      />
                    </label>
                    {imageUrl && <button type="button" disabled={isUploading} onClick={() => setImageUrl("")} className="py-2 text-xs text-red-700">Remove photo</button>}
                    <p className="text-[10px] text-neutral-400 mt-1">
                      Supports JPG, PNG, WebP from your device.
                    </p>
                  </div>
                </div>

              </div>

              {/* Price & Size */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Base Nightly Rate ($ USD) *
                  </label>
                  <input
                    type="number"
                    required
                    min="10"
                    step="5"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="280"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-bold bg-neutral-50/50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Room Area ($m^2$)
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={sizeSqM}
                    onChange={(e) => setSizeSqM(e.target.value)}
                    placeholder="58"
                    className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                  />
                </div>
              </div>

              {/* Max Occupancy */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Max Adults *
                  </label>
                  <select
                    value={maxAdults}
                    onChange={(e) => setMaxAdults(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                  >
                    {[1, 2, 3, 4, 6, 8].map((num) => (
                      <option key={num} value={num}>
                        {num} Adults
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Max Children
                  </label>
                  <select
                    value={maxChildren}
                    onChange={(e) => setMaxChildren(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                  >
                    {[0, 1, 2, 3, 4].map((num) => (
                      <option key={num} value={num}>
                        {num} Children
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Bed Type
                  </label>
                  <input
                    type="text"
                    value={bedType}
                    onChange={(e) => setBedType(e.target.value)}
                    placeholder="1 King Bed"
                    className="w-full px-3 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 font-semibold bg-neutral-50/50"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the suite ambiance, view orientation, luxury textures, and unique features..."
                  className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-brand-600 focus:outline-none text-neutral-900 bg-neutral-50/50 leading-relaxed"
                />
              </div>

              {/* Modal Buttons */}
              <div className="pt-4 border-t border-neutral-100 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-neutral-200 text-neutral-600 font-bold hover:bg-neutral-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || isUploading}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 active:scale-95 disabled:opacity-60 text-white font-bold shadow-md transition"
                >
                  {isSubmitting ? "Saving…" : editingId ? "Save Changes" : "Save Room Type"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
