"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MAX_ROOM_PHOTOS } from "@/lib/room-photos";
import {
  BedDouble,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Wrench,
  Ban,
  Trash2,
  Edit2,
  ExternalLink,
  Layers,
  ArrowRight,
  LayoutGrid,
  Table as TableIcon,
  X,
  AlertCircle,
  Building,
  DollarSign,
  ShieldAlert,
  UploadCloud,
  Check,
} from "lucide-react";

interface RoomType {
  id: string;
  name: string;
  slug: string;
  basePrice: number | string;
  bedType?: string | null;
  maxAdults: number;
}

interface RoomImage {
  id: string;
  imageUrl: string;
  altText?: string | null;
  isFeatured: boolean;
}

interface PhysicalRoom {
  id: string;
  roomNumber: string;
  floor: number;
  status: "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE";
  customPrice?: number | string | null;
  sizeSqM?: number | null;
  amenityIds: string[];
  roomTypeId: string;
  roomType: RoomType;
  images: RoomImage[];
}

interface AmenityOption {
  id: string;
  name: string;
  category: string | null;
}

interface PhysicalRoomsManagementProps {
  initialRooms: PhysicalRoom[];
  initialRoomTypes: RoomType[];
  initialAmenities: AmenityOption[];
}

/** Normalises a room returned by /api/v1/admin/rooms into the shape this page uses. */
function fromApiRoom(r: any): PhysicalRoom {
  return {
    ...r,
    customPrice: r.customPrice !== null && r.customPrice !== undefined ? Number(r.customPrice) : null,
    sizeSqM: r.sizeSqM ?? null,
    amenityIds: (r.roomAmenities || []).map((ra: any) => ra.amenityId),
  };
}

export const PhysicalRoomsManagement: React.FC<PhysicalRoomsManagementProps> = ({
  initialRooms,
  initialRoomTypes,
  initialAmenities,
}) => {
  const [rooms, setRooms] = useState<PhysicalRoom[]>(initialRooms);
  const [roomTypes] = useState<RoomType[]>(initialRoomTypes);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFloor, setSelectedFloor] = useState<string>("ALL");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [selectedType, setSelectedType] = useState<string>("ALL");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");

  // Add/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<PhysicalRoom | null>(null);

  // Form State
  const [formRoomNumber, setFormRoomNumber] = useState("");
  const [formFloor, setFormFloor] = useState("1");
  const [formRoomTypeId, setFormRoomTypeId] = useState(roomTypes[0]?.id || "");
  const [formStatus, setFormStatus] = useState<"AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE">("AVAILABLE");
  const [photos, setPhotos] = useState<string[]>([]);
  const [progress, setProgress] = useState("");
  const [formCustomPrice, setFormCustomPrice] = useState("");
  const [formSize, setFormSize] = useState("");
  const [formAmenityIds, setFormAmenityIds] = useState<string[]>([]);
  const amenityName = (id: string) => initialAmenities.find((a) => a.id === id)?.name;
  const toggleAmenity = (id: string) =>
    setFormAmenityIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length || isUploading) return;
    if (files.length + photos.length > MAX_ROOM_PHOTOS) {
      setProgress("Choose up to " + (MAX_ROOM_PHOTOS - photos.length) + " more photos.");
      return;
    }
    setIsUploading(true);
    setErrorMessage("");
    const failed: string[] = [];
    try {
      for (const [i, file] of files.entries()) {
        setProgress("Uploading " + (i + 1) + " of " + files.length);
        try {
          if (file.size > 5242880) throw Error("Over 5 MB");
          const form = new FormData();
          form.append("file", file);
          const res = await fetch("/api/v1/upload/image", { method: "POST", body: form });
          const data = await res.json();
          if (!res.ok || !data.url) throw Error(data.error || "Upload failed");
          setPhotos(current => [...current, data.url]);
        } catch (error) {
          failed.push(file.name + " (" + (error instanceof Error ? error.message : "Upload failed") + ")");
        }
      }
      setProgress(failed.length ? "Skipped: " + failed.join(", ") : "Uploaded. Save the room to publish your photos.");
    } finally {
      setIsUploading(false);
    }
  };

  // Unique floors in data
  const existingFloors = Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b);

  // Filtered rooms
  const filteredRooms = rooms.filter((room) => {
    const matchesSearch =
      room.roomNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      room.roomType?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFloor = selectedFloor === "ALL" || String(room.floor) === selectedFloor;
    const matchesStatus = selectedStatus === "ALL" || room.status === selectedStatus;
    const matchesType = selectedType === "ALL" || room.roomTypeId === selectedType;

    return matchesSearch && matchesFloor && matchesStatus && matchesType;
  });

  // Calculate quick stats
  const totalRooms = rooms.length;
  const availableRooms = rooms.filter((r) => r.status === "AVAILABLE").length;
  const maintenanceRooms = rooms.filter((r) => r.status === "MAINTENANCE").length;
  const outOfServiceRooms = rooms.filter((r) => r.status === "OUT_OF_SERVICE").length;

  const openAddModal = () => {
    setEditingRoom(null);
    setFormRoomNumber("");
    setFormFloor("1");
    setFormRoomTypeId(roomTypes[0]?.id || "");
    setFormStatus("AVAILABLE");
    setFormCustomPrice("");
    setFormSize("");
    setFormAmenityIds([]);
    setPhotos([]);
    setProgress("");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const openEditModal = (room: PhysicalRoom) => {
    setEditingRoom(room);
    setFormRoomNumber(room.roomNumber);
    setFormFloor(String(room.floor));
    setFormRoomTypeId(room.roomTypeId);
    setFormStatus(room.status);
    setFormCustomPrice(room.customPrice ? String(room.customPrice) : "");
    setFormSize(room.sizeSqM ? String(room.sizeSqM) : "");
    setFormAmenityIds(room.amenityIds || []);
    setPhotos(room.images.map(img => img.imageUrl));
    setProgress("");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    if (isUploading || isSubmitting) return;
    setIsSubmitting(true);

    try {
      if (!formRoomNumber.trim()) {
        throw new Error("Room Number is required (e.g. 101, 102).");
      }
      if (!formRoomTypeId) {
        throw new Error("Please select a Room Type category.");
      }

      if (editingRoom) {
        // UPDATE
        const res = await fetch("/api/v1/admin/rooms", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingRoom.id,
            roomNumber: formRoomNumber.trim(),
            floor: Number(formFloor),
            roomTypeId: formRoomTypeId,
            status: formStatus,
            customPrice: formCustomPrice ? Number(formCustomPrice) : null,
            sizeSqM: formSize ? Number(formSize) : null,
            amenityIds: formAmenityIds,
            imageUrls: photos,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to update room");
        }

        setRooms(rooms.map((r) => (r.id === editingRoom.id ? fromApiRoom(data.data) : r)));
        setSuccessMessage(`Room #${data.data.roomNumber} updated successfully!`);
      } else {
        // CREATE
        const res = await fetch("/api/v1/admin/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            roomNumber: formRoomNumber.trim(),
            floor: Number(formFloor),
            roomTypeId: formRoomTypeId,
            status: formStatus,
            customPrice: formCustomPrice ? Number(formCustomPrice) : null,
            sizeSqM: formSize ? Number(formSize) : null,
            amenityIds: formAmenityIds,
            imageUrls: photos,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to create room");
        }

        setRooms([...rooms, fromApiRoom(data.data)]);
        setSuccessMessage(`Physical Room #${data.data.roomNumber} added to inventory!`);
      }

      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStatusChange = async (
    roomId: string,
    newStatus: "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE"
  ) => {
    try {
      const res = await fetch("/api/v1/admin/rooms/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRooms(
          rooms.map((r) => (r.id === roomId ? { ...r, status: newStatus } : r))
        );
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const handleDelete = async (roomId: string, roomNumber: string) => {
    if (!window.confirm(`Are you sure you want to delete Room #${roomNumber} from physical inventory?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/rooms?id=${roomId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.error || "Failed to delete room");
        return;
      }

      setRooms(rooms.filter((r) => r.id !== roomId));
      setSuccessMessage(`Room #${roomNumber} deleted from inventory.`);
    } catch (err: any) {
      alert("Error deleting room: " + err.message);
    }
  };

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Physical Room Inventory
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 2
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Manage individual numbered rooms, floor allocations, housekeeping statuses, and rate overrides.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/room-types"
            className="px-3 py-2 text-xs font-semibold text-neutral-700 bg-white border border-neutral-200 rounded-xl hover:bg-neutral-50 transition inline-flex items-center space-x-1.5 shadow-sm"
          >
            <Check className="w-3.5 h-3.5 text-brand-600" />
            <span>Room Types</span>
          </Link>

          <button
            onClick={openAddModal}
            className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm hover:shadow transition inline-flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD PHYSICAL ROOM</span>
          </button>
        </div>
      </div>

      {/* 2. Room Types Dependency Warning Banner (if 0 room types exist) */}
      {roomTypes.length === 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-amber-900 text-sm">
              No Room Types Defined in System
            </h4>
            <p className="text-amber-700 mt-0.5">
              Before adding physical numbered rooms (e.g. 101, 102), you must first define at least one Room Type category (e.g. Deluxe Oceanfront Suite) in Admin Page 1.
            </p>
            <div className="mt-2.5">
              <Link
                href="/admin/room-types"
                className="inline-flex items-center space-x-1.5 font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg transition"
              >
                <span>Go to Admin Page 1: Room Types</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 3. Feedback Messages */}
      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center justify-between animate-fadeIn">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span className="font-medium">{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage("")} className="text-emerald-600 hover:text-emerald-800">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4. Stats Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl p-4 border border-neutral-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Total Rooms</p>
            <p className="text-2xl font-bold text-neutral-900 mt-1 font-mono">{totalRooms}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-neutral-100 flex items-center justify-center text-neutral-600">
            <Building className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600">Available</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1 font-mono">{availableRooms}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-600">Maintenance</p>
            <p className="text-2xl font-bold text-amber-700 mt-1 font-mono">{maintenanceRooms}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-red-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-red-600">Out of Service</p>
            <p className="text-2xl font-bold text-red-700 mt-1 font-mono">{outOfServiceRooms}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
            <Ban className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 5. Filters & Controls */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by room # (e.g. 101) or room type..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-700 font-medium focus:outline-none focus:border-brand-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="MAINTENANCE">Maintenance</option>
              <option value="OUT_OF_SERVICE">Out of Service</option>
            </select>

            {/* Room Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-700 font-medium focus:outline-none focus:border-brand-500"
            >
              <option value="ALL">All Room Types</option>
              {roomTypes.map((rt) => (
                <option key={rt.id} value={rt.id}>
                  {rt.name}
                </option>
              ))}
            </select>

            {/* Floor Filter */}
            <select
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              className="px-3 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl text-neutral-700 font-medium focus:outline-none focus:border-brand-500"
            >
              <option value="ALL">All Floors</option>
              {existingFloors.map((fl) => (
                <option key={fl} value={String(fl)}>
                  Floor {fl}
                </option>
              ))}
            </select>

            {/* View Mode Toggle */}
            <div className="bg-neutral-100 p-1 rounded-xl flex items-center space-x-1 border border-neutral-200">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs font-bold transition ${
                  viewMode === "grid"
                    ? "bg-white text-brand-700 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
                title="Grid View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg text-xs font-bold transition ${
                  viewMode === "table"
                    ? "bg-white text-brand-700 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
                title="Table View"
              >
                <TableIcon className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Empty State */}
      {filteredRooms.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <BedDouble className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-1">
            No Physical Rooms Found
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {rooms.length === 0
              ? "All default dummy rooms have been cleared. Register your hotel's actual room numbers (e.g. 101, 102) to build your live booking inventory."
              : "No physical rooms match the current search or filters. Clear your filters to see all rooms."}
          </p>
          {roomTypes.length > 0 ? (
            <button
              onClick={openAddModal}
              className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>+ ADD FIRST PHYSICAL ROOM</span>
            </button>
          ) : (
            <Link
              href="/admin/room-types"
              className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
            >
              <Check className="w-4 h-4" />
              <span>CREATE ROOM TYPE FIRST</span>
            </Link>
          )}
        </div>
      ) : viewMode === "grid" ? (
        /* 7. Grid View (Cards grouped by floor or flat) */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredRooms.map((room) => {
            const price = room.customPrice || room.roomType?.basePrice || 0;
            const img = room.images?.[0]?.imageUrl || "/images/room-placeholder.svg";

            return (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-neutral-200/90 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  {/* Image & Status Badge */}
                  <div className="h-36 relative overflow-hidden bg-neutral-100">
                    <Image
                      src={img}
                      alt={`Room ${room.roomNumber}`}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/35" />

                    {/* Room Number Chip */}
                    <div className="absolute top-3 left-3 bg-white/95 px-2.5 py-1 rounded-lg text-neutral-900 font-mono font-bold text-xs shadow-sm flex items-center space-x-1.5">
                      <BedDouble className="w-3.5 h-3.5 text-brand-600" />
                      <span>Room {room.roomNumber}</span>
                    </div>

                    {/* Floor Chip */}
                    <div className="absolute top-3 right-3 bg-black/60 text-white px-2 py-0.5 rounded-md text-[10px] font-bold">
                      Floor {room.floor}
                    </div>

                    {/* Quick Status Toggle */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                      <select
                        value={room.status}
                        onChange={(e) =>
                          handleQuickStatusChange(
                            room.id,
                            e.target.value as "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE"
                          )
                        }
                        className={`text-[11px] font-bold px-2 py-1 rounded-lg border shadow-sm transition focus:outline-none cursor-pointer ${
                          room.status === "AVAILABLE"
                            ? "bg-emerald-500 text-white border-emerald-400"
                            : room.status === "MAINTENANCE"
                            ? "bg-amber-500 text-white border-amber-400"
                            : "bg-red-500 text-white border-red-400"
                        }`}
                      >
                        <option value="AVAILABLE" className="bg-white text-neutral-800">
                          ● Available
                        </option>
                        <option value="MAINTENANCE" className="bg-white text-neutral-800">
                          ▲ Maintenance
                        </option>
                        <option value="OUT_OF_SERVICE" className="bg-white text-neutral-800">
                          ✕ Out of Service
                        </option>
                      </select>

                      <span className="text-[10px] font-semibold text-white/90">
                        {room.roomType?.bedType || "King Bed"}
                      </span>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded border border-brand-100 font-bold truncate max-w-[170px]">
                        {room.roomType?.name || "General Suite"}
                      </span>
                      <span className="text-xs font-bold text-neutral-900 font-mono">
                        ${Number(price).toLocaleString()}
                        <span className="text-[10px] font-normal text-neutral-400">/nt</span>
                      </span>
                    </div>

                    <p className="text-[11px] text-neutral-500 line-clamp-1">
                      Max: {room.roomType?.maxAdults || 2} Adults{room.sizeSqM ? ` • ${room.sizeSqM} m²` : ""}
                    </p>
                    {room.amenityIds?.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {room.amenityIds.slice(0, 5).map((id) => (
                          <span key={id} className="text-[10px] bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded">
                            {amenityName(id)}
                          </span>
                        ))}
                        {room.amenityIds.length > 5 && (
                          <span className="text-[10px] text-neutral-400">+{room.amenityIds.length - 5} more</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="px-4 py-3 bg-neutral-50/80 border-t border-neutral-100 flex items-center justify-between text-xs">
                  <Link
                    href={`/rooms/${room.roomType?.slug || ""}`}
                    target="_blank"
                    className="text-[11px] font-bold text-brand-700 hover:text-brand-800 hover:underline inline-flex items-center space-x-1"
                  >
                    <span>Guest View</span>
                    <ExternalLink className="w-3 h-3" />
                  </Link>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => openEditModal(room)}
                      className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-white rounded-lg transition"
                      title="Edit Room"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(room.id, room.roomNumber)}
                      className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Room"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 8. Table View */
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-neutral-200 text-xs">
              <thead className="bg-neutral-50 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-5 py-3.5 text-left">Room #</th>
                  <th className="px-5 py-3.5 text-left">Room Type Category</th>
                  <th className="px-5 py-3.5 text-left">Floor</th>
                  <th className="px-5 py-3.5 text-left">Nightly Rate</th>
                  <th className="px-5 py-3.5 text-left">Occupancy</th>
                  <th className="px-5 py-3.5 text-left">Housekeeping Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-neutral-800">
                {filteredRooms.map((room) => {
                  const price = room.customPrice || room.roomType?.basePrice || 0;
                  return (
                    <tr key={room.id} className="hover:bg-neutral-50/80 transition-colors">
                      <td className="px-5 py-3.5 font-bold font-mono text-neutral-900">
                        <span className="bg-neutral-100 border border-neutral-200 px-2 py-1 rounded text-xs">
                          #{room.roomNumber}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-bold text-neutral-900">{room.roomType?.name}</p>
                        <p className="text-[10px] text-neutral-400 font-mono">/{room.roomType?.slug}</p>
                      </td>
                      <td className="px-5 py-3.5 font-medium text-neutral-600">
                        Floor {room.floor}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-neutral-900 font-mono">
                        ${Number(price).toLocaleString()}
                        {room.customPrice && (
                          <span className="ml-1 text-[9px] font-bold text-brand-600">(Custom)</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-neutral-600">
                        {room.roomType?.maxAdults || 2} Adults
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={room.status}
                          onChange={(e) =>
                            handleQuickStatusChange(
                              room.id,
                              e.target.value as "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE"
                            )
                          }
                          className={`text-[11px] font-bold px-2 py-1 rounded-md border cursor-pointer ${
                            room.status === "AVAILABLE"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : room.status === "MAINTENANCE"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-red-50 text-red-700 border-red-200"
                          }`}
                        >
                          <option value="AVAILABLE">Available</option>
                          <option value="MAINTENANCE">Maintenance</option>
                          <option value="OUT_OF_SERVICE">Out of Service</option>
                        </select>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          onClick={() => openEditModal(room)}
                          className="text-neutral-400 hover:text-neutral-800 p-1 rounded"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5 inline" />
                        </button>
                        <button
                          onClick={() => handleDelete(room.id, room.roomNumber)}
                          className="text-neutral-400 hover:text-red-600 p-1 rounded"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 9. Modal: Add / Edit Physical Room */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              disabled={isUploading || isSubmitting} onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                {editingRoom ? `Edit Room #${editingRoom.roomNumber}` : "Add New Physical Room"}
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Assign a room number, floor level, and tie it to a Room Type category.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Room Number */}
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Room Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 101, 102"
                    value={formRoomNumber}
                    onChange={(e) => setFormRoomNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono font-bold"
                  />
                </div>

                {/* Floor Number */}
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Floor Level *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    placeholder="1"
                    value={formFloor}
                    onChange={(e) => setFormFloor(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                  />
                </div>
              </div>

              {/* Room Type Category */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Room Type Category *
                </label>
                {roomTypes.length > 0 ? (
                  <select
                    value={formRoomTypeId}
                    onChange={(e) => setFormRoomTypeId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-neutral-800 font-medium"
                  >
                    {roomTypes.map((rt) => (
                      <option key={rt.id} value={rt.id}>
                        {rt.name} (${Number(rt.basePrice).toLocaleString()}/night)
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="text-xs text-red-600 bg-red-50 p-2.5 rounded-xl border border-red-200">
                    No room types defined. Please create a Room Type first.
                  </p>
                )}
              </div>

              {/* Status & Custom Price */}
              <div className="grid grid-cols-2 gap-3">
                {/* Status */}
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Operational Status *
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(
                        e.target.value as "AVAILABLE" | "MAINTENANCE" | "OUT_OF_SERVICE"
                      )
                    }
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-neutral-800 font-medium"
                  >
                    <option value="AVAILABLE">Available</option>
                    <option value="MAINTENANCE">Maintenance</option>
                    <option value="OUT_OF_SERVICE">Out of Service</option>
                  </select>
                </div>

                {/* Custom Price Override */}
                <div>
                  <label className="block text-xs font-bold text-neutral-700 mb-1">
                    Custom Rate ($ USD - Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Leave blank for base"
                    value={formCustomPrice}
                    onChange={(e) => setFormCustomPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-mono"
                  />
                </div>
              </div>

              {/* Room size & specifications */}
              <div className="bg-neutral-50/80 p-4 rounded-2xl border border-neutral-200 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-bold text-neutral-800">Room Specifications</span>
                  <label className="flex items-center gap-2 text-xs text-neutral-600">
                    Size (m²)
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 35"
                      value={formSize}
                      onChange={(e) => setFormSize(e.target.value)}
                      className="w-20 px-2 py-1.5 text-xs bg-white border border-neutral-200 rounded-lg font-mono"
                    />
                  </label>
                </div>
                <p className="text-[11px] text-neutral-500">
                  Tick what this room has. Guests see these on the website. Rooms with the same type, price and
                  specifications are sold together as one option.
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {initialAmenities.map((a) => (
                    <label
                      key={a.id}
                      className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer transition ${
                        formAmenityIds.includes(a.id)
                          ? "bg-brand-50 border-brand-300 text-brand-800 font-semibold"
                          : "bg-white border-neutral-200 text-neutral-600"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={formAmenityIds.includes(a.id)}
                        onChange={() => toggleAmenity(a.id)}
                        className="accent-brand-600"
                      />
                      <span className="truncate">{a.name}</span>
                    </label>
                  ))}
                </div>
                {initialAmenities.length === 0 && (
                  <p className="text-[11px] text-amber-700">No amenities yet. Add them on the Amenities page first.</p>
                )}
              </div>

              <fieldset disabled={isUploading || isSubmitting} className="space-y-3">
                <legend className="text-sm font-bold">Room photos ({photos.length}/{MAX_ROOM_PHOTOS})</legend>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50 py-4 text-sm font-bold text-brand-700">
                  <UploadCloud size={18} /> {isUploading ? "Uploading..." : "Add photos"}
                  <input type="file" multiple accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={handleFileUpload} disabled={photos.length >= MAX_ROOM_PHOTOS} />
                </label>
                <p className="text-xs text-neutral-500">Select multiple JPEG, PNG or WebP files. Up to 5 MB each.</p>
                <p role="status" className="break-words text-xs text-brand-700">{progress}</p>
                <div className="grid grid-cols-3 gap-2">
                  {photos.map((url, index) => (
                    <div key={url} className="relative overflow-hidden rounded-lg border bg-white">
                      <div className="relative aspect-[4/3]"><Image src={url} alt={"Room photo " + (index + 1)} fill sizes="135px" className="object-cover" /></div>
                      <button type="button" aria-label={"Remove photo " + (index + 1)} className="absolute right-1 top-1 rounded-full bg-black/70 p-1 text-white" onClick={() => setPhotos(photos.filter(p => p !== url))}><X size={15} /></button>
                      <button type="button" disabled={!index} onClick={() => setPhotos([url, ...photos.filter(p => p !== url)])} className="w-full py-2 text-[11px] font-bold text-brand-600 disabled:bg-brand-600 disabled:text-white">{index ? "Set cover" : "Cover"}</button>
                    </div>
                  ))}
                </div>
              </fieldset>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  disabled={isUploading || isSubmitting} onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading || isSubmitting || roomTypes.length === 0}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingRoom
                    ? "Save Changes"
                    : "Register Physical Room"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
