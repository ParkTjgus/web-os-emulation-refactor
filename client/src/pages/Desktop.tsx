import { useState } from 'react';
import { Terminal, FileText, Folder } from 'lucide-react';
import { Icon } from '@/components/commonComponents/Icon';
import  { DesktopBar }   from '@/components/DesktopBar';
import { IconData } from '@/types/desktop';
// import { WindowManager } from '@components/windowManager/WindowManager';
// import { useWindowStore } from '@/store/windowStore';

const INITIAL_ICONS: IconData[] = [
  { id: '1', name: 'Terminal', icon: Terminal, x: 20, y: 20 },
  { id: '2', name: 'Notepad', icon: FileText, x: 20, y: 120 },
  { id: '3', name: 'Documents', icon: Folder, x: 20, y: 220 },
];

export function Desktop() {

  // const createWindow = useWindowStore((state) => state.createWindow);

  const [icons] = useState<IconData[]>(INITIAL_ICONS);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  const handleDesktopClick = () => {
    setSelectedIcon(null);
  };

  const handleIconSelect = (id: string) => {
    setSelectedIcon(id);
  };

  const handleIconDoubleClick = (iconType: string) => {
    console.log(`Opening ${iconType}...`);

    // // 아이콘 타입별로 다른 컴포넌트 생성
    // const appComponents = {
    //   terminal: <Terminal />,
    //   notepad: <Notepad />,
    //   // ..
    // };

    // createWindow(
    //   iconType,                    // 제목
    //   100 + Math.random() * 100,   // x (랜덤)
    //   100 + Math.random() * 100,   // y (랜덤)
    //   appComponents[iconType],     // 내용
    //   800,                         // 너비
    //   600                          // 높이
    // );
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

      {/* 모든 창 렌더링 */}
      {/* <WindowManager /> */}

      {/* DesktopBar */}
      <DesktopBar />
    </div>
  );
}