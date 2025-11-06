import { LucideIcon } from 'lucide-react';

export interface IconData {
    id: string;
    name: string;
    icon: LucideIcon;
    x: number;
    y: number;
}

export interface IconProps {
    id: string;
    name: string;
    icon: LucideIcon;
    x: number;
    y: number;
    isSelected: boolean;
    onSelect: (id: string) => void;
    onDoubleClick?: () => void;
}