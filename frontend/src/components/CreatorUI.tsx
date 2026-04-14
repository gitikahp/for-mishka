import { useRef, useState, useCallback } from "react";
import { useFlipbookStore } from "../store";
import { PAGE_WIDTH, PAGE_HEIGHT } from "../types";
import type { FlipbookImage } from "../types";
import { ImagePlus, Trash2, Eye, Save, Plus } from "lucide-react";

const CANVAS_SCALE = 0.55;

export function CreatorUI() {
  const {
    flipbook,
    currentPageIndex,
    selectedImageId,
    setCurrentPage,
    addPage,
    deletePage,
    addImage,
    updateImage,
    deleteImage,
    selectImage,
    setMode,
    setTitle,
    saveToLocalStorage,
    viewerBgColor,
    setViewerBgColor,
  } = useFlipbookStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragState, setDragState] = useState<{
    imageId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);
  const [resizeState, setResizeState] = useState<{
    imageId: string;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);
  const [showSaveToast, setShowSaveToast] = useState(false);

  const currentPage = flipbook.pages[currentPageIndex];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const src = ev.target?.result as string;
      if (src) addImage(src);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSave = () => {
    saveToLocalStorage();
    setShowSaveToast(true);
    setTimeout(() => setShowSaveToast(false), 2000);
  };

  const handleMouseDown = (e: React.MouseEvent, img: FlipbookImage) => {
    e.stopPropagation();
    selectImage(img.id);
    setDragState({
      imageId: img.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: img.x,
      origY: img.y,
    });
  };

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragState) {
        const dx = (e.clientX - dragState.startX) / CANVAS_SCALE;
        const dy = (e.clientY - dragState.startY) / CANVAS_SCALE;
        updateImage(dragState.imageId, {
          x: dragState.origX + dx,
          y: dragState.origY + dy,
        });
      }
      if (resizeState) {
        const dx = (e.clientX - resizeState.startX) / CANVAS_SCALE;
        const dy = (e.clientY - resizeState.startY) / CANVAS_SCALE;
        updateImage(resizeState.imageId, {
          width: Math.max(40, resizeState.origW + dx),
          height: Math.max(40, resizeState.origH + dy),
        });
      }
    },
    [dragState, resizeState, updateImage],
  );

  const handleMouseUp = useCallback(() => {
    setDragState(null);
    setResizeState(null);
  }, []);

  const handleResizeDown = (e: React.MouseEvent, img: FlipbookImage) => {
    e.stopPropagation();
    e.preventDefault();
    selectImage(img.id);
    setResizeState({
      imageId: img.id,
      startX: e.clientX,
      startY: e.clientY,
      origW: img.width,
      origH: img.height,
    });
  };

  return (
    <div
      className="creator-container"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <aside className="creator-sidebar">
        <div className="sidebar-section">
          <h3>Flipbook</h3>
          <input
            className="title-input"
            value={flipbook.title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Flipbook Title"
          />
        </div>

        <div className="sidebar-section">
          <div className="section-header">
            <h3>Pages</h3>
            <button className="icon-btn" onClick={addPage} title="Add page">
              <Plus size={16} />
            </button>
          </div>
          <div className="page-list">
            {flipbook.pages.map((page, i) => (
              <div
                key={page.id}
                className={`page-thumb ${i === currentPageIndex ? "active" : ""}`}
                onClick={() => setCurrentPage(i)}
              >
                <div
                  className="thumb-preview"
                  style={{ backgroundColor: page.backgroundColor }}
                >
                  <span className="thumb-label">
                    {page.type === "cover"
                      ? "Cover"
                      : page.type === "back-cover"
                        ? "Back"
                        : i}
                  </span>
                </div>
                {page.type === "page" && (
                  <button
                    className="thumb-delete"
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePage(page.id);
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-actions">
          <div
            className="sidebar-section"
            style={{ marginBottom: 0, paddingBottom: 0 }}
          >
            <h3>Preview Background</h3>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="color"
                value={viewerBgColor}
                onChange={(e) => setViewerBgColor(e.target.value)}
                style={{
                  width: 32,
                  height: 32,
                  border: "none",
                  borderRadius: 6,
                  cursor: "pointer",
                  padding: 2,
                  background: "none",
                }}
              />
              <span
                style={{ fontSize: 12, color: "#777", fontFamily: "monospace" }}
              >
                {viewerBgColor}
              </span>
            </div>
          </div>
          <button
            className="action-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            <ImagePlus size={16} /> Add Image
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
          {selectedImageId && (
            <button
              className="action-btn danger"
              onClick={() => deleteImage(selectedImageId)}
            >
              <Trash2 size={16} /> Delete Image
            </button>
          )}
          <button className="action-btn" onClick={handleSave}>
            <Save size={16} /> Save
          </button>
          <button
            className="action-btn primary"
            onClick={() => setMode("viewer")}
          >
            <Eye size={16} /> Preview
          </button>
        </div>
      </aside>

      <main className="creator-canvas" onClick={() => selectImage(null)}>
        <div
          className="page-canvas"
          style={{
            width: PAGE_WIDTH,
            height: PAGE_HEIGHT,
            backgroundColor: currentPage?.backgroundColor || "#fff",
            transform: `scale(${CANVAS_SCALE})`,
            transformOrigin: "center center",
          }}
        >
          {currentPage?.images.map((img) => (
            <div
              key={img.id}
              className={`canvas-image ${
                selectedImageId === img.id ? "selected" : ""
              }`}
              style={{
                left: img.x,
                top: img.y,
                width: img.width,
                height: img.height,
              }}
              onMouseDown={(e) => handleMouseDown(e, img)}
            >
              <img src={img.src} alt="" draggable={false} />
              {selectedImageId === img.id && (
                <div
                  className="resize-handle"
                  onMouseDown={(e) => handleResizeDown(e, img)}
                />
              )}
            </div>
          ))}

          <div className="page-badge">
            {currentPage?.type === "cover"
              ? "Front Cover"
              : currentPage?.type === "back-cover"
                ? "Back Cover"
                : `Page ${currentPageIndex}`}
          </div>
        </div>
      </main>

      {showSaveToast && <div className="save-toast">Saved!</div>}
    </div>
  );
}
