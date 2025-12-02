import { useWindowStore } from '@/store/windowStore';
import { WindowComponent } from '@/components/commonComponents/WindowComponent';

export function WindowManager() {
  const windows = useWindowStore((state) => state.windows);

  return (
    <div className="w-full h-full bg-transparent">
      {windows.map((window) => {
        const ContentComponent = window.content;

        return (
          <WindowComponent
            key={window.id}
            id={window.id}
            title={window.title}
            x={window.x}
            y={window.y}
            width={window.width}
            height={window.height}
            zIndex={window.zIndex}
            isMinimized={window.isMinimized}
            isMaximized={window.isMaximized}
            isActive={window.zIndex === Math.max(...windows.map((w) => w.zIndex))}
          >
            <ContentComponent width={window.width} height={window.height} windowId={window.id} />
          </WindowComponent>
        );
      })}
    </div>
  );
}
