import type { ComponentType } from 'react';
import {
  Building2,
  Calculator,
  Droplets,
  FileText,
  Hammer,
  Handshake,
  HardHat,
  ReceiptText,
  Scale,
  Shield,
  Thermometer,
  Trash2,
  Volume2,
  Waves,
  Wrench,
  type LucideProps,
} from 'lucide-react';

const iconMap: Record<string, ComponentType<LucideProps>> = {
  droplets: Droplets,
  thermometer: Thermometer,
  receipt: ReceiptText,
  building: Building2,
  scale: Scale,
  wrench: Wrench,
  waves: Waves,
  hammer: Hammer,
  trash: Trash2,
  volume: Volume2,
  'hard-hat': HardHat,
  shield: Shield,
  calculator: Calculator,
  handshake: Handshake,
  document: FileText,
};

export function AppIcon({ name, ...props }: { name: string } & LucideProps) {
  const IconComponent = iconMap[name] ?? FileText;
  return <IconComponent {...props} />;
}
