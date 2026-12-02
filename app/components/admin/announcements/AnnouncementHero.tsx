"use client";

import React from "react";

export default function AnnouncementHero() {
  return (
    <section className="relative bg-[#172B15] text-white border-b border-[#2D5A1E]/40 overflow-hidden">
      <div className="max-w-5xl mx-auto px-6 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24 text-center">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-light tracking-tight text-white leading-[1.12]">
          Company News &amp;{" "}
          <span className="font-serif italic font-normal text-[#8CC63F]">
            Announcements
          </span>
        </h1>
      </div>
    </section>
  );
}