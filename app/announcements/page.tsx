"use client";

import React, { useEffect, useState } from "react";
import LuxuryNavbar from "@/app/components/Navbar";
import LuxuryFooter from "@/app/components/LuxuryFooter";
import AnnouncementHero from "../components/admin/announcements/AnnouncementHero";
import AnnouncementCards from "../components/admin/announcements/AnnouncementCards";
import {
  AnnouncementItem,
  getPublicActiveAnnouncements,
} from "@/lib/announcementService";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublicActiveAnnouncements()
      .then((data) => setAnnouncements(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#172B15] font-sans selection:bg-[#8CC63F]/30">
      {/* 1. Storefront Global Navbar */}
<LuxuryNavbar/>

      {/* 2. Corporate Editorial Hero */}
      <main className="flex-1">
        <AnnouncementHero />

        {/* 3. Structured Announcement Cards */}
        <AnnouncementCards items={announcements} loading={loading} />
      </main>

      {/* Storefront Footer */}
      <LuxuryFooter />
    </div>
  );
}