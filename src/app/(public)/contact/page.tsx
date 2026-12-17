import { MapPin, Navigation, Phone, MessageCircle, Mail } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { getHotelSettings } from "@/config/hotel-settings";
import { directions, hotelPin } from "@/lib/hotel-pin";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const hotel = getHotelSettings();
  const phone = siteConfig.contact.whatsapp;
  const digits = phone.replace(/\D/g, "");
  const pin = hotelPin(hotel.mapPin);
  const query = encodeURIComponent(pin || hotel.address);
  const search = "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(pin || hotel.hotelName + ", " + hotel.address);
  return (
    <div className="max-w-5xl mx-auto px-5 py-12 md:py-16">
      <h1 className="text-3xl font-bold text-neutral-900 mb-7">Contact &amp; Location</h1>
      <div className="grid gap-8 md:grid-cols-2 text-neutral-600">
        <section>
          <h2 className="font-semibold text-neutral-900 text-xl mb-2">{siteConfig.name}</h2>
          <p className="flex items-start gap-2"><MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-600" />{hotel.address}</p>
          <div className="my-6 space-y-3 text-sm">
            <a className="flex items-center gap-2 hover:text-brand-600" href={"tel:+" + digits}><Phone size={17} /><strong>Phone:</strong>{phone}</a>
            <a className="flex items-center gap-2 hover:text-brand-600" href={"https://wa.me/" + digits}><MessageCircle size={17} /><strong>WhatsApp:</strong>{phone}</a>
            <a className="flex items-center gap-2 break-all hover:text-brand-600" href={"mailto:" + siteConfig.contact.email}><Mail size={17} /><strong>Email:</strong>{siteConfig.contact.email}</a>
          </div>
          <a href={pin ? directions(pin) : search} className="inline-flex items-center gap-2 rounded-lg bg-brand-600 hover:bg-brand-700 px-5 py-3 font-bold text-white">
            <Navigation size={18} />{pin ? "Tracking" : "Find hotel on Google Maps"}
          </a>
          <p className="mt-3 text-sm">{pin ? "Allow location access in Google Maps for directions from your current location." : "Area map only. Please confirm the hotel entrance before travelling."}</p>
        </section>
        <iframe title={pin ? "Hotel entrance on Google Maps" : "Hotel area on Google Maps"} loading="lazy" allowFullScreen
          referrerPolicy="no-referrer-when-downgrade" className="w-full min-h-72 h-full rounded-2xl border border-neutral-200"
          src={"https://www.google.com/maps?q=" + query + "&z=" + (pin ? 17 : 12) + "&output=embed"} />
      </div>
    </div>
  );
}
