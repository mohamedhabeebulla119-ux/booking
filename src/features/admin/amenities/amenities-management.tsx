"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Coffee,
  Plus,
  Search,
  Wifi,
  Waves,
  Bath,
  Wind,
  Tv,
  Sun,
  Utensils,
  Shield,
  Heart,
  BedDouble,
  Trash2,
  Edit2,
  CheckCircle2,
  AlertCircle,
  X,
  Layers,
  Sparkle,
  DownloadCloud,
  Check,
} from "lucide-react";

interface Amenity {
  id: string;
  name: string;
  icon?: string | null;
  category?: string | null;
  _count?: {
    roomAmenities: number;
  };
}

interface AmenitiesManagementProps {
  initialAmenities: Amenity[];
}

const AVAILABLE_ICONS = [
  { name: "Wifi", label: "WiFi", icon: Wifi },
  { name: "Waves", label: "Ocean / Waves", icon: Waves },
  { name: "Bath", label: "Bath / Shower", icon: Bath },
  { name: "Coffee", label: "Coffee / Drinks", icon: Coffee },
  { name: "Wind", label: "Air Conditioning", icon: Wind },
  { name: "Tv", label: "Television", icon: Tv },
  { name: "Sun", label: "Outdoor / Pool", icon: Sun },
  { name: "Utensils", label: "Dining / Mini Bar", icon: Utensils },
  { name: "Shield", label: "Security / Safe", icon: Shield },
  { name: "Heart", label: "Butler / Service", icon: Heart },
  { name: "BedDouble", label: "Bedding", icon: BedDouble },
  { name: "Sparkles", label: "General", icon: Check },
];

const CATEGORIES = [
  "Room",
  "Bathroom",
  "Outdoor",
  "Dining",
  "Technology",
  "Services",
  "General",
];

export const AmenitiesManagement: React.FC<AmenitiesManagementProps> = ({
  initialAmenities,
}) => {
  const [amenities, setAmenities] = useState<Amenity[]>(initialAmenities);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAmenity, setEditingAmenity] = useState<Amenity | null>(null);

  // Form State
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("Room");
  const [formIcon, setFormIcon] = useState("Wifi");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const renderIcon = (iconName?: string | null) => {
    const key = (iconName || "").toLowerCase().trim();
    switch (key) {
      case "wifi":
        return <Wifi className="w-5 h-5 text-brand-600" />;
      case "waves":
      case "ocean":
        return <Waves className="w-5 h-5 text-brand-600" />;
      case "bath":
      case "shower":
        return <Bath className="w-5 h-5 text-brand-600" />;
      case "coffee":
        return <Coffee className="w-5 h-5 text-amber-600" />;
      case "wind":
      case "ac":
        return <Wind className="w-5 h-5 text-brand-600" />;
      case "tv":
        return <Tv className="w-5 h-5 text-brand-600" />;
      case "sun":
      case "droplets":
      case "pool":
        return <Sun className="w-5 h-5 text-amber-500" />;
      case "utensils":
      case "cup-soda":
      case "drink":
      case "food":
        return <Utensils className="w-5 h-5 text-emerald-600" />;
      case "shield":
      case "safe":
        return <Shield className="w-5 h-5 text-neutral-600" />;
      case "heart":
      case "butler":
        return <Heart className="w-5 h-5 text-red-500" />;
      case "bed":
      case "beddouble":
        return <BedDouble className="w-5 h-5 text-brand-600" />;
      default:
        return <Check className="w-5 h-5 text-brand-600" />;
    }
  };

  const getCategoryBadge = (category?: string | null) => {
    switch (category) {
      case "Bathroom":
        return "bg-brand-50 text-brand-700 border-brand-200";
      case "Outdoor":
        return "bg-amber-50 text-amber-700 border-amber-200";
      case "Dining":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Technology":
        return "bg-brand-50 text-brand-700 border-brand-200";
      case "Services":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-brand-50 text-brand-700 border-brand-200";
    }
  };

  const openAddModal = () => {
    setEditingAmenity(null);
    setFormName("");
    setFormCategory("Room");
    setFormIcon("Sparkles");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: Amenity) => {
    setEditingAmenity(item);
    setFormName(item.name);
    setFormCategory(item.category || "General");
    setFormIcon(item.icon || "Sparkles");
    setErrorMessage("");
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      if (!formName.trim()) {
        throw new Error("Amenity name is required.");
      }

      if (editingAmenity) {
        // UPDATE
        const res = await fetch("/api/v1/admin/amenities", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: editingAmenity.id,
            name: formName.trim(),
            category: formCategory,
            icon: formIcon,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to update amenity");
        }

        setAmenities(
          amenities.map((a) => (a.id === editingAmenity.id ? data.data : a))
        );
        setSuccessMessage(`Amenity "${data.data.name}" updated!`);
      } else {
        // CREATE
        const res = await fetch("/api/v1/admin/amenities", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            category: formCategory,
            icon: formIcon,
          }),
        });

        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to create amenity");
        }

        setAmenities([...amenities, data.data]);
        setSuccessMessage(`Amenity "${data.data.name}" added to catalog!`);
      }

      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the amenities catalog?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/v1/admin/amenities?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.error || "Failed to delete amenity");
        return;
      }

      setAmenities(amenities.filter((a) => a.id !== id));
      setSuccessMessage(`Amenity "${name}" removed successfully.`);
    } catch (err: any) {
      alert("Error deleting amenity: " + err.message);
    }
  };

  const handleSeedPresets = async () => {
    setIsSeeding(true);
    setErrorMessage("");
    try {
      const res = await fetch("/api/v1/admin/amenities/seed", {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to seed presets");
      }
      setAmenities(data.data);
      setSuccessMessage(data.message || "12 standard luxury presets added!");
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to load presets");
    } finally {
      setIsSeeding(false);
    }
  };

  // Filtered
  const filteredAmenities = amenities.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesCategory =
      selectedCategory === "ALL" || item.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 text-neutral-800 max-w-7xl mx-auto pb-12">
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
              Amenities & In-Room Features
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
              ADMIN PAGE 3
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-500 mt-1">
            Configure room features, luxury bathroom amenities, outdoor suites, and in-room technology.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {amenities.length === 0 && (
            <button
              onClick={handleSeedPresets}
              disabled={isSeeding}
              className="px-3.5 py-2 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 rounded-xl transition inline-flex items-center space-x-1.5 shadow-sm"
            >
              <DownloadCloud className="w-3.5 h-3.5" />
              <span>{isSeeding ? "Loading..." : "Load 12 Luxury Presets"}</span>
            </button>
          )}

          <button
            onClick={openAddModal}
            className="px-4 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow-sm hover:shadow transition inline-flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>+ ADD NEW AMENITY</span>
          </button>
        </div>
      </div>

      {/* 2. Success Feedback */}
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

      {/* 3. Category Filter Tabs & Search */}
      <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-neutral-200 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search amenities (e.g. WiFi, Plunge Pool, Rain Shower)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedCategory === "ALL"
                  ? "bg-brand-600 text-white"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              All ({amenities.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = amenities.filter((a) => a.category === cat).length;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    selectedCategory === cat
                      ? "bg-brand-600 text-white shadow-sm"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  }`}
                >
                  {cat} {count > 0 && `(${count})`}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Amenities Grid / Empty State */}
      {filteredAmenities.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-12 text-center max-w-2xl mx-auto shadow-sm">
          <div className="w-16 h-16 bg-brand-50 text-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Coffee className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-neutral-900 mb-1">
            No Amenities in Catalog
          </h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto mb-6">
            {amenities.length === 0
              ? "Your hotel features catalog is currently empty. You can add individual amenities or load our 12 standard luxury presets (WiFi, Pool, Rain Shower, Butler, etc.) in 1 click."
              : "No amenities match your search criteria. Try a different term or clear the filter."}
          </p>
          <div className="flex items-center justify-center space-x-3">
            {amenities.length === 0 && (
              <button
                onClick={handleSeedPresets}
                disabled={isSeeding}
                className="px-4 py-2.5 text-xs font-bold text-brand-700 bg-brand-50 border border-brand-200 hover:bg-brand-100 rounded-xl transition inline-flex items-center space-x-1.5 shadow-sm"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>{isSeeding ? "Loading..." : "Load 12 Luxury Presets"}</span>
              </button>
            )}
            <button
              onClick={openAddModal}
              className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl shadow transition inline-flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>+ ADD CUSTOM AMENITY</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredAmenities.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-neutral-200/90 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {renderIcon(item.icon)}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold border uppercase tracking-wider ${getCategoryBadge(
                      item.category
                    )}`}
                  >
                    {item.category || "General"}
                  </span>
                </div>

                <h4 className="font-bold text-sm text-neutral-900 group-hover:text-brand-700 transition-colors">
                  {item.name}
                </h4>

                <p className="text-[11px] text-neutral-400 mt-1 flex items-center space-x-1">
                  <span>Icon:</span>
                  <span className="font-mono text-neutral-600">{item.icon || "Sparkles"}</span>
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-100 flex items-center justify-between text-xs">
                <span className="text-[11px] font-medium text-neutral-500">
                  {item._count?.roomAmenities || 0} Rooms linked
                </span>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => openEditModal(item)}
                    className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-50 rounded-lg transition"
                    title="Edit"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(item.id, item.name)}
                    className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 animate-fadeIn">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-sm border border-neutral-100 relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900">
                {editingAmenity ? "Edit Amenity" : "New Hotel Amenity"}
              </h3>
              <p className="text-xs text-neutral-500 mt-1">
                Define feature names, categories, and luxury icons for guest display.
              </p>
            </div>

            {errorMessage && (
              <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Amenity Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marble Rain Shower, High-Speed WiFi"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-medium"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1">
                  Category *
                </label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-neutral-50 border border-neutral-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-neutral-800 font-medium"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Icon Picker */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 mb-1.5">
                  Select Visual Icon
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {AVAILABLE_ICONS.map((ico) => {
                    const IconComp = ico.icon;
                    const isSelected = formIcon === ico.name;
                    return (
                      <button
                        key={ico.name}
                        type="button"
                        onClick={() => setFormIcon(ico.name)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center justify-center space-y-1 transition ${
                          isSelected
                            ? "bg-brand-50 border-brand-500 text-brand-700 shadow-sm"
                            : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                        }`}
                      >
                        <IconComp className="w-4 h-4" />
                        <span className="text-[9px] font-bold truncate max-w-[60px]">
                          {ico.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 text-xs font-bold text-neutral-600 hover:bg-neutral-100 rounded-xl transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 disabled:opacity-50 rounded-xl shadow transition"
                >
                  {isSubmitting
                    ? "Saving..."
                    : editingAmenity
                    ? "Save Changes"
                    : "Add Amenity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
