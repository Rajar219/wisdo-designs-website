import React from "react";
import { Metadata } from "next";
import { BusinessDoctorDashboard } from "../BusinessDoctorDashboard";

export const metadata: Metadata = {
  title: "Business Doctor AI Workspace | WISDO",
  description:
    "Interactive Business Doctor AI application workspace for small business financial and operational analysis.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function BusinessDoctorAppPage() {
  return <BusinessDoctorDashboard />;
}
