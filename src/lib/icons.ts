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
  type LucideIcon,
} from "lucide-react";

export const CATEGORY_ICON_LIST = [
  { name: "Home", label: "Casa", icon: Home },
  { name: "Utensils", label: "Alimentação", icon: Utensils },
  { name: "Car", label: "Transporte", icon: Car },
  { name: "HeartPulse", label: "Saúde", icon: HeartPulse },
  { name: "Zap", label: "Contas", icon: Zap },
  { name: "Film", label: "Lazer", icon: Film },
  { name: "ShoppingBag", label: "Compras", icon: ShoppingBag },
  { name: "Tv", label: "Assinaturas", icon: Tv },
  { name: "TrendingUp", label: "Investimentos", icon: TrendingUp },
  { name: "Briefcase", label: "Trabalho", icon: Briefcase },
  { name: "Wallet", label: "Carteira", icon: Wallet },
  { name: "GraduationCap", label: "Educação", icon: GraduationCap },
  { name: "Plane", label: "Viagem", icon: Plane },
  { name: "Coffee", label: "Café", icon: Coffee },
  { name: "Dumbbell", label: "Academia", icon: Dumbbell },
  { name: "PawPrint", label: "Pet", icon: PawPrint },
  { name: "Gift", label: "Presentes", icon: Gift },
  { name: "Smartphone", label: "Tech", icon: Smartphone },
  { name: "Shield", label: "Seguros", icon: Shield },
  { name: "Landmark", label: "Banco", icon: Landmark },
] as const;

export type CategoryIconName = (typeof CATEGORY_ICON_LIST)[number]["name"];

const ICON_MAP = new Map<string, LucideIcon>(
  CATEGORY_ICON_LIST.map((entry) => [entry.name, entry.icon])
);

export function getCategoryIcon(name: string): LucideIcon {
  return ICON_MAP.get(name) ?? Tag;
}

export const CATEGORY_COLORS = [
  { hex: "#10B981", label: "Esmeralda" },
  { hex: "#0EA5E9", label: "Azul Céu" },
  { hex: "#F59E0B", label: "Âmbar" },
  { hex: "#F43F5E", label: "Rosa Coral" },
  { hex: "#14B8A6", label: "Turquesa" },
  { hex: "#3B82F6", label: "Azul" },
  { hex: "#F97316", label: "Laranja" },
  { hex: "#EC4899", label: "Magenta" },
  { hex: "#84CC16", label: "Lima" },
  { hex: "#64748B", label: "Ardósia" },
] as const;
