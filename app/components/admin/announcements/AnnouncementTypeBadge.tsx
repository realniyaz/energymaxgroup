"use client";

import React from "react";
import { Info, CheckCircle2, AlertTriangle, Sparkles } from "lucide-react";
import { AnnouncementType } from "@/lib/announcementService";

interface Props {
  type: AnnouncementType;
}

export default function AnnouncementTypeBadge({ type }: Props) {
  switch (type) {
    case "PROMOTION":
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100/80 text-amber-800 border border-amber-300/60">
          <Sparkles className="w-3 h-3 text-amber-600" />
          <span>Promotion</span>
        </span>
      );
    case "SUCCESS":
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#8CC63F]/20 text-[#2D5A1E] border border-[#8CC63F]/40">
          <CheckCircle2 className="w-3 h-3 text-[#639E1F]" />
          <span>Success</span>
        </span>
      );
    case "WARNING":
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100/80 text-red-800 border border-red-200">
          <AlertTriangle className="w-3 h-3 text-red-600" />
          <span>Warning</span>
        </span>
      );
    case "INFO":
    default:
      return (
        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200">
          <Info className="w-3 h-3 text-slate-500" />
          <span>Info</span>
        </span>
      );
  }
}