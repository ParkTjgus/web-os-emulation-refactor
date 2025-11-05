import { useState } from 'react';
import { Terminal, FileText, Folder } from 'lucide-react';
import { Icon } from '@/components/commonComponents/Icon';
import  { DesktopBar }   from '@/components/DesktopBar';

interface IconData {
  id: string;
  name: string;
  icon: any;
  x: number;
  y: number;
}

const INITIAL_ICONS: IconData[] = [
  { id: '1', name: 'Terminal', icon: Terminal, x: 20, y: 20 },
  { id: '2', name: 'Notepad', icon: FileText, x: 20, y: 120 },
  { id: '3', name: 'Documents', icon: Folder, x: 20, y: 220 },
];

export function Desktop() {
  const [icons] = useState<IconData[]>(INITIAL_ICONS);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  const handleDesktopClick = () => {
    setSelectedIcon(null);
  };

  const handleIconSelect = (id: string) => {
    setSelectedIcon(id);
  };

  const handleIconDoubleClick = (name: string) => {
    console.log(`Opening ${name}...`);
    // 나중에 창 열기 로직 추가
  };

  return (
    <div 
      className="relative w-screen h-screen bg-gradient-to-br from-gray-900 via-zinc-900 to-black overflow-hidden"
      onClick={handleDesktopClick}
    >
      {/* Desktop Icons */}
      {icons.map((icon) => (
        <Icon
          key={icon.id}
          id={icon.id}
          name={icon.name}
          icon={icon.icon}
          x={icon.x}
          y={icon.y}
          isSelected={selectedIcon === icon.id}
          onSelect={handleIconSelect}
          onDoubleClick={() => handleIconDoubleClick(icon.name)}
        />
      ))}

      {/* DesktopBar */}
      <DesktopBar />
    </div>
  );
}