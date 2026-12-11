import React from 'react';
import {
  Atom,
  Briefcase,
  Clapperboard,
  Compass,
  Cpu,
  Film,
  Flame,
  Gamepad2,
  Globe,
  GraduationCap,
  MapPin,
  Music,
  Package,
  PawPrint,
  Pizza,
  Sparkles,
  Star,
  Trophy,
  Tv,
  Utensils,
  type LucideIcon
} from 'lucide-react';

const ICON_MAP: Record<string, LucideIcon> = {
  Utensils,
  Pizza,
  Film,
  Clapperboard,
  Tv,
  Trophy,
  Star,
  Briefcase,
  Cpu,
  PawPrint,
  Globe,
  MapPin,
  Sparkles,
  Music,
  Package,
  Compass,
  GraduationCap,
  Flame,
  Gamepad2,
  Atom
};

export const CategoryIcon: React.FC<{
  name: string;
  size?: number;
  color?: string;
}> = ({ name, size = 20, color }) => {
  const IconComponent = ICON_MAP[name] ?? Sparkles;
  return <IconComponent size={size} color={color} aria-hidden="true" />;
};
