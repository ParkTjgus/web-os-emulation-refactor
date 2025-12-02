import { FileText, LucideIcon, Settings, Terminal } from 'lucide-react';

const WINDOW_ICONS: Record<string, LucideIcon> = {
  terminal: Terminal,
  notepad: FileText,
  settings: Settings,
};

export const getWindowIcon = (title: string): LucideIcon | null => {
  return WINDOW_ICONS[title.toLowerCase()] || null;
};
