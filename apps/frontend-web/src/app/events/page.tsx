"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  AlarmClock,
  BellRing,
  CalendarHeart,
  CheckCircle2,
  Flame,
  MapPin,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAuth } from "@/contexts/auth-context";

const raffleDrops = [
  {
    id: "raffle-cosmic",
    name: "Cosmic Foamposite 'Lunar Fizz'",
    releaseDate: "Feb 29, 2026 – 09:00 PST",
    heat: "Ultra Heat",
    description: "NASA archive materials meet iridescent Foamposite shells. Only 260 units.",
    perks: ["DNA scan match on pickup", "Signed COA by LegitLabs™"],
    images: [
      "/images/raffles/cosmic-1.webp",
      "/images/raffles/cosmic-2.webp",
      "/images/raffles/cosmic-3.webp",
    ],
  },
  {
    id: "raffle-baklava",
    name: "Istanbul Street 'Baklava Runner'",
    releaseDate: "Mar 12, 2026 – 14:00 TRT",
    heat: "Neighborhood Exclusive",
    description: "Hand-stitched uppers inspired by Beyoğlu neon—includes spice-scented packaging.",
    perks: ["VIP line at BrandBazaar Karaköy", "Chef-curated tasting invite"],
    images: [
      "/images/raffles/baklava-1.webp",
      "/images/raffles/baklava-2.webp",
      "/images/raffles/baklava-3.webp",
    ],
  },
];

const liveEvents = [
  {
    id: "event-hydro",
    title: "Hydro-Dunk Immersion Lab",
    location: "Brooklyn Warehouse 212",
    date: "Mar 01, 2026",
    vibe: "Wear-test sneakers underwater while DJs sample bubble sounds.",
    capacity: 120,
  },
  {
    id: "event-night",
    title: "Night Market Sneaker Safari",
    location: "Kadıköy Ferry Terminal",
    date: "Mar 20, 2026",
    vibe: "Glow-in-the-dark scavenger hunt for one-off customs + street food mashups.",
    capacity: 300,
  },
  {
    id: "event-zero",
    title: "Zero-Gravity Lacing Session",
    location: "Berlin Soundstage 8",
    date: "Apr 05, 2026",
    vibe: "VR-assisted choreo with floating laces + modular kits.",
    capacity: 90,
  },
];

export default function EventsPage() {
  const { user } = useAuth();
  const [activeRaffle, setActiveRaffle] = useState<typeof raffleDrops[0] | null>(null);
  const [activeEvent, setActiveEvent] = useState<typeof liveEvents[0] | null>(null);
  const [raffleModalId, setRaffleModalId] = useState<string | null>(null);
  const [eventModalId, setEventModalId] = useState<string | null>(null);
  const [raffleForm, setRaffleForm] = useState({ email: "", ssn: "", size: "" });
  const [eventNotes, setEventNotes] = useState("");
  const [notifyVia, setNotifyVia] = useState({ sms: true, email: true, push: false });
  const [imagePreviewSrc, setImagePreviewSrc] = useState<string | null>(null);

  const attendee = useMemo(() => user?.email ?? "Guest", [user?.email]);

  const resetRaffleForm = () => setRaffleForm({ email: user?.email ?? "", ssn: "", size: "" });

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <header className="rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-700 p-8 shadow-2xl space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-wide font-semibold">
            <Sparkles className="h-5 w-5" aria-hidden />
            BrandBazaar Events & Raffles
          </div>
          <div className="flex flex-wrap justify-between gap-6">
            <div>
              <p className="text-sm text-white/80">Welcome, {attendee}</p>
              <h1 className="text-4xl md:text-5xl font-bold mt-2">Weird sneaker energy, all in one place.</h1>
              <p className="mt-3 text-white/80 max-w-2xl">
                Secure raffle slots with gov-ID validation, or RSVP to live experiences that ping your inbox and phone
                before doors open. All reservations sync with the upcoming gamification perks.
              </p>
            </div>
            <div className="flex flex-col gap-3 bg-white/10 rounded-2xl border border-white/30 px-6 py-5 min-w-[240px]">
              <p className="text-sm uppercase tracking-wide text-white/70">Event signals</p>
              <div className="text-4xl font-extrabold">03</div>
              <p className="text-sm text-white/80">Live invites awaiting you</p>
              <Button variant="secondary" asChild className="bg-white text-slate-900 hover:bg-slate-100">
                <Link href="/gamification" prefetch={false}>
                  Sync with Gamification
                </Link>
              </Button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-white text-slate-900 p-6 space-y-6 shadow-xl">
            <div className="flex items-center gap-3">
              <Flame className="h-5 w-5 text-rose-500" aria-hidden />
              <h2 className="text-2xl font-semibold">Drop raffles</h2>
            </div>
            <p className="text-sm text-slate-500">
              Identity-gated entries. We tokenize your SSN last four + email so bots stay out. Winners notified 12h before launch.
            </p>
            <div className="space-y-4">
              {raffleDrops.map((drop) => (
                <div key={drop.id} className="rounded-2xl border border-slate-100 p-5 bg-slate-50 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wide text-rose-500">{drop.heat}</p>
                      <h3 className="text-xl font-semibold text-slate-900">{drop.name}</h3>
                      <p className="text-sm text-slate-500">{drop.releaseDate}</p>
                    </div>
                    <Dialog open={raffleModalId === drop.id} onOpenChange={(open) => setRaffleModalId(open ? drop.id : null)}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setActiveRaffle(drop);
                            resetRaffleForm();
                            setRaffleModalId(drop.id);
                          }}
                        >
                          View details
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="w-full max-w-4xl">
                        <DialogHeader>
                          <DialogTitle>{activeRaffle?.name ?? drop.name}</DialogTitle>
                          <DialogDescription>
                            Explore the drop story, gallery, and secure your entry. Provide verified contact info. We hash your SSN (last 4 digits) before storing.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-6 md:grid-cols-2">
                          <div className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                              {(activeRaffle ?? drop).images.map((src) => (
                                <button
                                  type="button"
                                  key={src}
                                  onClick={() => setImagePreviewSrc(src)}
                                  className="relative h-32 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-800 group"
                                >
                                  <span className="sr-only">Enlarge sneaker image</span>
                                  <Image src={src} alt="Raffle sneaker" fill className="object-cover" sizes="50vw" />
                                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition" />
                                </button>
                              ))}
                            </div>
                            <div className="rounded-xl bg-slate-900 text-white p-4 space-y-2">
                              <p className="text-sm font-semibold flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-emerald-400" /> Entry perks
                              </p>
                              <ul className="text-xs text-white/80 space-y-1 list-disc list-inside">
                                {(activeRaffle ?? drop).perks.map((perk) => (
                                  <li key={perk}>{perk}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                          <form className="space-y-4">
                            <div>
                              <Label htmlFor="raffle-email">Email</Label>
                              <Input
                                id="raffle-email"
                                type="email"
                                required
                                value={raffleForm.email}
                                onChange={(e) => setRaffleForm((prev) => ({ ...prev, email: e.target.value }))}
                              />
                            </div>
                            <div>
                              <Label htmlFor="raffle-ssn">Social security (last 4)</Label>
                              <Input
                                id="raffle-ssn"
                                inputMode="numeric"
                                maxLength={4}
                                required
                                value={raffleForm.ssn}
                                onChange={(e) =>
                                  setRaffleForm((prev) => ({ ...prev, ssn: e.target.value.replace(/\D/g, "").slice(0, 4) }))
                                }
                              />
                            </div>
                            <div>
                              <Label htmlFor="raffle-size">Preferred size (EU)</Label>
                              <Input
                                id="raffle-size"
                                placeholder="43"
                                value={raffleForm.size}
                                onChange={(e) => setRaffleForm((prev) => ({ ...prev, size: e.target.value }))}
                              />
                            </div>
                            {!user && (
                              <p className="text-xs text-red-500">
                                Please log in to enter raffles. Your details stay client-side until authenticated.
                              </p>
                            )}
                          </form>
                        </div>
                        <DialogFooter className="gap-2 sm:gap-0">
                          <Button variant="outline" onClick={() => setRaffleModalId(null)}>
                            Close
                          </Button>
                          <Button type="submit" disabled={!user}>
                            Enter raffle
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  <p className="text-sm text-slate-600">{drop.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-black border border-white/10 p-6 space-y-6">
            <div className="flex items-center gap-3">
              <CalendarHeart className="h-5 w-5 text-cyan-300" aria-hidden />
              <h2 className="text-2xl font-semibold">Events radar</h2>
            </div>
            <p className="text-sm text-white/70">
              RSVP to wild experiences. Add notes, toggle reminders, and auto-sync to your calendar + push notifications.
            </p>
            <div className="space-y-4">
              {liveEvents.map((event) => (
                <div key={event.id} className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-semibold">{event.title}</p>
                    <span className="text-xs uppercase tracking-wide text-white/70">{event.date}</span>
                  </div>
                  <p className="text-sm text-white/80 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-cyan-300" aria-hidden />
                    {event.location}
                  </p>
                  <p className="text-sm text-white/70">{event.vibe}</p>
                  <div className="text-xs text-white/60 flex items-center gap-2">
                    <Users className="h-4 w-4" aria-hidden />
                    Capacity {event.capacity}
                  </div>
                  <Dialog open={eventModalId === event.id} onOpenChange={(open) => setEventModalId(open ? event.id : null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="ghost"
                        className="text-cyan-300 hover:bg-white/10"
                        onClick={() => {
                          setActiveEvent(event);
                          setNotifyVia({ sms: true, email: true, push: false });
                          setEventNotes("");
                          setEventModalId(event.id);
                        }}
                      >
                        View details
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-full max-w-4xl">
                      <DialogHeader>
                        <DialogTitle>{activeEvent?.title ?? event.title}</DialogTitle>
                        <DialogDescription>
                          Choose how you want to be nudged. We’ll send reminders 7 days, 24 hours, and 1 hour prior.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="grid gap-6 md:grid-cols-2">
                        <div className="space-y-4">
                          <div className="rounded-2xl border border-white/20 p-4">
                            <p className="text-sm text-white/70 flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-cyan-300" aria-hidden />
                              {(activeEvent ?? event).location}
                            </p>
                            <p className="text-sm text-white/70 flex items-center gap-2 mt-2">
                              <CalendarHeart className="h-4 w-4 text-cyan-300" aria-hidden />
                              {(activeEvent ?? event).date}
                            </p>
                            <p className="text-sm text-white/70 mt-4">{(activeEvent ?? event).vibe}</p>
                            <p className="text-xs text-white/60 mt-2 flex items-center gap-2">
                              <Users className="h-4 w-4" aria-hidden />
                              Capacity {(activeEvent ?? event).capacity} attendees
                            </p>
                          </div>
                          <p className="text-xs text-white/70">
                            We hold your RSVP slot for 15 minutes after doors open. Push reminders require mobile app login.
                          </p>
                        </div>
                        <form className="space-y-4 bg-white rounded-2xl p-4 text-slate-900">
                          <div>
                            <Label htmlFor="event-email">Email</Label>
                            <Input id="event-email" type="email" defaultValue={user?.email ?? ""} required />
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { key: "sms", label: "SMS", icon: <Ticket className="h-4 w-4" /> },
                              { key: "email", label: "Email", icon: <BellRing className="h-4 w-4" /> },
                              { key: "push", label: "Push", icon: <AlarmClock className="h-4 w-4" /> },
                            ].map((option) => (
                              <button
                                key={option.key}
                                type="button"
                                onClick={() =>
                                  setNotifyVia((prev) => ({ ...prev, [option.key]: !prev[option.key as keyof typeof prev] }))
                                }
                                className={`rounded-xl border px-3 py-3 flex flex-col items-center gap-2 text-sm transition ${
                                  notifyVia[option.key as keyof typeof notifyVia]
                                    ? "border-cyan-400 bg-cyan-50 text-cyan-900"
                                    : "border-gray-200 bg-white text-gray-500"
                                }`}
                              >
                                {option.icon}
                                {option.label}
                              </button>
                            ))}
                          </div>
                          <div>
                            <Label htmlFor="event-notes">Notes (allergies / arrival windows)</Label>
                            <Textarea
                              id="event-notes"
                              placeholder="Need vegan bites, arriving with 2 friends..."
                              value={eventNotes}
                              onChange={(e) => setEventNotes(e.target.value)}
                            />
                          </div>
                          {!user && (
                            <p className="text-xs text-red-500">
                              Login required to reserve spots. We’ll unlock reminders after authentication.
                            </p>
                          )}
                        </form>
                      </div>
                      <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setEventModalId(null)}>
                          Close
                        </Button>
                        <Button disabled={!user}>Reserve spot</Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/10 bg-slate-900 p-6 space-y-5">
          <div className="flex items-center gap-3">
            <Ticket className="h-5 w-5 text-violet-300" aria-hidden />
            <h2 className="text-2xl font-semibold">Need a dedicated raffle room?</h2>
          </div>
          <p className="text-sm text-white/70">
            Coming soon: host your own micro raffles with BrandBazaar’s anti-bot stack. Tap below to join the beta list.
          </p>
          <Button variant="outline" className="border-violet-400 text-violet-200 hover:bg-violet-400/10">
            Join host beta
          </Button>
        </section>

        <Dialog open={!!imagePreviewSrc} onOpenChange={(open) => !open && setImagePreviewSrc(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle className="sr-only">Sneaker preview</DialogTitle>
            </DialogHeader>
            {imagePreviewSrc && (
              <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-slate-200 dark:bg-slate-900">
                <Image src={imagePreviewSrc} alt="Sneaker preview enlarged" fill className="object-contain" sizes="90vw" />
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}


