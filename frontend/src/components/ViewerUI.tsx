import { useFlipbookStore } from "../store";
import { FlipBook } from "./FlipBook";

export function ViewerUI() {
  const { flipbook, viewerBgColor } = useFlipbookStore();

  return (
    <div className="viewer-container" style={{ background: viewerBgColor }}>
      <FlipBook pages={flipbook.pages} />
    </div>
  );
}
