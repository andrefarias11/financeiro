"use client";

import {
  Briefcase,
  Car,
  Coffee,
  Dumbbell,
  Film,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  PawPrint,
  Plane,
  Shield,
  ShoppingBag,
  Smartphone,
  Tag,
  TrendingUp,
  Tv,
  Utensils,
  Wallet,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryIconBadgeProps {
  iconName?: string;
  color?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

function CategoryGlyph({
  name,
  className,
}: {
  name: string;
  className: string;
}) {
  switch (name) {
    case "Home":
      return <Home className={className} strokeWidth={2} />;
    case "Utensils":
      return <Utensils className={className} strokeWidth={2} />;
    case "Car":
      return <Car className={className} strokeWidth={2} />;
    case "HeartPulse":
      return <HeartPulse className={className} strokeWidth={2} />;
    case "Zap":
      return <Zap className={className} strokeWidth={2} />;
    case "Film":
      return <Film className={className} strokeWidth={2} />;
    case "ShoppingBag":
      return <ShoppingBag className={className} strokeWidth={2} />;
    case "Tv":
      return <Tv className={className} strokeWidth={2} />;
    case "TrendingUp":
      return <TrendingUp className={className} strokeWidth={2} />;
    case "Briefcase":
      return <Briefcase className={className} strokeWidth={2} />;
    case "Wallet":
      return <Wallet className={className} strokeWidth={2} />;
    case "GraduationCap":
      return <GraduationCap className={className} strokeWidth={2} />;
    case "Plane":
      return <Plane className={className} strokeWidth={2} />;
    case "Coffee":
      return <Coffee className={className} strokeWidth={2} />;
    case "Dumbbell":
      return <Dumbbell className={className} strokeWidth={2} />;
    case "PawPrint":
      return <PawPrint className={className} strokeWidth={2} />;
    case "Gift":
      return <Gift className={className} strokeWidth={2} />;
    case "Smartphone":
      return <Smartphone className={className} strokeWidth={2} />;
    case "Shield":
      return <Shield className={className} strokeWidth={2} />;
    case "Landmark":
      return <Landmark className={className} strokeWidth={2} />;
    default:
      return <Tag className={className} strokeWidth={2} />;
  }
}

export function CategoryIconBadge({
  iconName = "Tag",
  color = "#64748B",
  size = "md",
  className,
}: CategoryIconBadgeProps) {
  const boxSize =
    size === "sm"
      ? "h-8 w-8 rounded-xl"
      : size === "lg"
        ? "h-12 w-12 rounded-2xl"
        : "h-10 w-10 rounded-[14px]";
  const iconSize =
    size === "sm" ? "h-4 w-4" : size === "lg" ? "h-5 w-5" : "h-[18px] w-[18px]";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border border-white/5",
        boxSize,
        className
      )}
      style={{
        backgroundColor: `${color}1F`,
        color,
      }}
      aria-hidden="true"
    >
      <CategoryGlyph name={iconName} className={iconSize} />
    </span>
  );
}
