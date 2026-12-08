import React, { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { HotelBosBookingWidget } from "@/features/rooms/components/hotelbos-booking-widget";
import { getPublicRoomTypes, type PublicRoomType } from "@/features/rooms/server/public-rooms";
import { db } from "@/lib/db/client";
import { getHotelSettings } from "@/config/hotel-settings";
import {
  ArrowLeft,
  Star,
  Users,
  Maximize2,
  Waves,
  Wifi,
  Wind,
  Coffee,
  Bath,
  Tv,
  CheckCircle,
  ShieldCheck,
  Clock,
  Ban,
  Baby,
  Check,
} from "lucide-react";

interface SuiteDetail {
  slug: string;
  name: string;
  tagline: string;
  description: string[];
  basePrice: number;
  sizeSqM: number | null;
  bedType: string | null;
  maxAdults: number;
  maxChildren: number;
  rating: number | null;
  reviewCount: number;
  mainImage: string;
  galleryImages: string[];
  features: { title: string; desc: string; icon: string }[];
}

function toSuiteDetail(room: PublicRoomType): SuiteDetail {
  const paragraphs = room.description
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    slug: room.slug,
    name: room.name,
    tagline: room.tagline,
    description: paragraphs.length ? paragraphs : [room.description],
    basePrice: room.basePrice,
    sizeSqM: room.sizeSqM,
    bedType: room.bedType,
    maxAdults: room.maxAdults,
    maxChildren: room.maxChildren,
    rating: room.rating,
    reviewCount: room.reviewCount,
    mainImage: room.image,
    galleryImages: room.galleryImages,
    features: room.amenities.map((a) => ({ title: a, desc: "", icon: "" })),
  };
}

export const dynamic = "force-dynamic";

export default async function RoomDetailPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams?: { [key: string]: string | string[] | undefined };
}) {
  const otherRooms = await getPublicRoomTypes();
  const room = otherRooms.find((r) => r.slug === params.slug);
  if (!room) notFound();
  const suite = toSuiteDetail(room);
  const settings = getHotelSettings();
  const facilities = (settings.facilities || []).filter(Boolean);

  // Only reviews approved by the hotel are shown publicly
  const reviews = await db.review.findMany({
    where: { isApproved: true, booking: { room: { roomTypeId: room.roomTypeId } } },
    include: { user: { select: { firstName: true, lastName: true, country: true } } },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  return (
    <div className="bg-white min-h-screen text-neutral-800 pb-24">
      {/* 1. Breadcrumb Bar */}
      <section className="bg-white border-b border-neutral-200/80 py-3.5 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs">
          <Link
            href="/rooms"
            className="inline-flex items-center gap-1.5 font-bold text-neutral-700 hover:text-brand-600 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to all rooms</span>
          </Link>

          <div className="hidden sm:flex items-center space-x-2 text-neutral-400">
            <Link href="/" className="hover:text-neutral-700">Home</Link>
            <span>/</span>
            <Link href="/rooms" className="hover:text-neutral-700">Rooms & Suites</Link>
            <span>/</span>
            <span className="font-semibold text-neutral-800">{suite.name}</span>
          </div>
        </div>
      </section>

      {/* 2. Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT COLUMN: Gallery & Suite Information (7 Cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Visual Showcase Gallery */}
            <div className="space-y-3">
              <div className="relative w-full h-[360px] sm:h-[460px] rounded-2xl overflow-hidden shadow-sm border border-neutral-200/80 bg-neutral-100 group">
                <Image
                  src={suite.mainImage}
                  alt={suite.name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
                {suite.rating !== null && (
                  <div className="absolute top-4 left-4 bg-black/60 text-white text-xs font-bold px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shadow">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    <span>
                      {suite.rating} ({suite.reviewCount} guest {suite.reviewCount === 1 ? "review" : "reviews"})
                    </span>
                  </div>
                )}
              </div>

              {/* Thumbnails Row (only when there are several real photos) */}
              {suite.galleryImages.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {suite.galleryImages.map((img, idx) => (
                    <div
                      key={idx}
                      className="relative h-20 sm:h-24 rounded-2xl overflow-hidden border-2 border-neutral-200/80 hover:border-brand-600 transition cursor-pointer shadow-sm"
                    >
                      <Image
                        src={img}
                        alt={`${suite.name} view ${idx + 1}`}
                        fill
                        className="object-cover hover:scale-110 transition-transform duration-300"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Suite Title, Badges & Overview */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-5">
              <div>
                <h1 className="text-3xl sm:text-4xl font-bold text-neutral-900 tracking-tight">
                  {suite.name}
                </h1>
              </div>

              {/* Key details (only what the admin entered) */}
              <div className="flex flex-wrap gap-3 pt-2 text-xs">
                {suite.sizeSqM ? (
                  <div className="bg-neutral-50 rounded-xl px-3 py-2.5 border border-neutral-200/80">
                    <span className="text-[10px] text-neutral-500 font-bold uppercase block">Room size</span>
                    <span className="font-bold text-neutral-900 flex items-center gap-1">
                      <Maximize2 className="w-3.5 h-3.5 text-brand-600" />
                      {suite.sizeSqM} m²
                    </span>
                  </div>
                ) : null}
                {suite.bedType ? (
                  <div className="bg-neutral-50 rounded-xl px-3 py-2.5 border border-neutral-200/80">
                    <span className="text-[10px] text-neutral-500 font-bold uppercase block">Bed</span>
                    <span className="font-bold text-neutral-900 block">{suite.bedType}</span>
                  </div>
                ) : null}
                <div className="bg-neutral-50 rounded-xl px-3 py-2.5 border border-neutral-200/80">
                  <span className="text-[10px] text-neutral-500 font-bold uppercase block">Guests</span>
                  <span className="font-bold text-neutral-900 flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-brand-600" />
                    Up to {suite.maxAdults} {suite.maxAdults === 1 ? "adult" : "adults"}
                    {suite.maxChildren > 0 && `, ${suite.maxChildren} ${suite.maxChildren === 1 ? "child" : "children"}`}
                  </span>
                </div>
              </div>

              {/* Room description (written by the admin) */}
              <div className="space-y-3 pt-4 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100">
                {suite.description.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>

            {/* Room specifications (set by the admin) */}
            {suite.features.length > 0 && (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-5">
                <h2 className="text-xl sm:text-2xl font-bold text-neutral-900">
                  What this room has
                </h2>
  
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {suite.features.map((feature, idx) => (
                    <div
                      key={idx}
                      className="flex items-start space-x-3.5 p-3.5 rounded-2xl bg-neutral-50/70 border border-neutral-200/80"
                    >
                      <div className="w-8 h-8 rounded-xl bg-brand-600/10 text-brand-600 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-neutral-900">{feature.title}</h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hotel-wide facilities (admin Settings) */}
            {facilities.length > 0 && (
              <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-3">
                <h3 className="text-lg font-bold text-neutral-900">Hotel facilities (for all guests)</h3>
                <div className="flex flex-wrap gap-2">
                  {facilities.map((f) => (
                    <span key={f} className="text-xs bg-brand-50 text-brand-700 px-3 py-1.5 rounded-full font-semibold">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Approved guest reviews (hidden until the admin approves one) */}
            {reviews.length > 0 && (
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-neutral-900">Guest Reviews</h3>
              {(
                <div className="space-y-4">
                  {reviews.map((r) => (
                    <div key={r.id} className="border-b border-neutral-100 last:border-0 pb-4 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-neutral-800">
                          {r.user.firstName} {r.user.lastName ? `${r.user.lastName[0]}.` : ""}
                          {r.user.country && <span className="text-xs font-normal text-neutral-400"> · {r.user.country}</span>}
                        </span>
                        <span className="text-sm text-amber-500" aria-label={`${r.rating} out of 5 stars`}>
                          {"★".repeat(r.rating)}
                          <span className="text-neutral-300">{"★".repeat(5 - r.rating)}</span>
                        </span>
                      </div>
                      {r.title && <p className="text-sm font-medium text-neutral-800 mt-1">{r.title}</p>}
                      <p className="text-sm text-neutral-600 mt-1">{r.comment}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
            )}

            {/* Stay policies (admin Settings) */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-neutral-200/90 shadow-sm space-y-4">
              <h3 className="text-lg font-bold text-neutral-900">Check-in &amp; cancellation</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-600 pt-1">
                <div className="flex items-center gap-2.5">
                  <Clock className="w-4 h-4 text-brand-600 shrink-0" />
                  <span>
                    Check-in from <strong>{settings.checkInTime}</strong> · Check-out by <strong>{settings.checkOutTime}</strong>
                  </span>
                </div>
                {settings.cancellationPolicy && (
                  <div className="flex items-center gap-2.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{settings.cancellationPolicy}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Reservation & Booking Widget (5 Cols) */}
          <aside className="lg:col-span-5">
            <Suspense
              fallback={
                <div className="bg-white rounded-2xl p-8 border border-neutral-200 text-xs text-neutral-400 shadow">
                  Loading reservation widget...
                </div>
              }
            >
              <HotelBosBookingWidget
                roomSlug={suite.slug}
                roomName={suite.name}
                basePrice={suite.basePrice}
                cancellationPolicy={settings.cancellationPolicy}
                image={suite.mainImage}
                maxAdults={suite.maxAdults}
                maxChildren={suite.maxChildren}
              />
            </Suspense>
          </aside>
        </div>

        {/* 3. Other rooms */}
        {otherRooms.some((r) => r.slug !== suite.slug) && (
          <section className="mt-16 pt-12 border-t border-neutral-200/80 space-y-6">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-brand-600 block mb-1">
                  Explore More
                </span>
                <h3 className="text-2xl sm:text-3xl font-bold text-neutral-900">
                  Other rooms
                </h3>
              </div>
              <Link
                href="/rooms"
                className="text-xs font-bold text-brand-600 hover:underline"
              >
                View all rooms →
              </Link>
            </div>
  
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherRooms
                .filter((s) => s.slug !== suite.slug)
                .slice(0, 3)
                .map(toSuiteDetail)
                .map((rec) => (
                  <div
                    key={rec.slug}
                    className="bg-white rounded-2xl border border-neutral-200/80 overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col"
                  >
                    <div className="relative h-48 w-full overflow-hidden bg-neutral-100">
                      <Image
                        src={rec.mainImage}
                        alt={rec.name}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 bg-brand-600 text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow">
                        ${rec.basePrice} / night
                      </div>
                    </div>
  
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h4 className="font-bold text-lg text-neutral-900 group-hover:text-brand-600 transition-colors">
                          {rec.name}
                        </h4>
                        <p className="text-xs text-neutral-500 line-clamp-2 mt-1 font-light">
                          {rec.tagline}
                        </p>
                      </div>
  
                      <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                        <span className="text-xs text-neutral-500">{rec.sizeSqM} m² • {rec.bedType}</span>
                        <Link
                          href={`/rooms/${rec.slug}`}
                          className="text-xs font-bold text-brand-600 hover:underline"
                        >
                          Explore →
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
