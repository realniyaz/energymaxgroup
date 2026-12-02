"use client";

import React from "react";
import { NewsStatus } from "@/lib/services/newsService";

interface Props {
  status: NewsStatus;
}

export default function NewsStatusBadge({ status }: Props) {
  switch (status) {
    case "published":
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#8CC63F]/20 text-[#2D5A1E] border border-[#8CC63F]/40">
          <span className="w-1.5 h-1.5 rounded-full bg-[#2D5A1E]" />
          <span>Published</span>
        </span>
      );
    case "archived":
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
          <span>Archived</span>
        </span>
      );
    case "draft":
    default:
      return (
        <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          <span>Draft</span>
        </span>
      );
  }
}