"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { motion } from "framer-motion";
import type { BouquetCanvasItem } from "@/store/bouquetStore";
import { useBouquetStore } from "@/store/bouquetStore";

export type FlowerItemProps = {
  item: BouquetCanvasItem;
  selected: boolean;
  canvasRef: React.RefObject<HTMLDivElement | null>;
};

export function FlowerItem({ item, selected, canvasRef }: FlowerItemProps) {
  const selectItem = useBouquetStore((s) => s.selectItem);
  const updateItemPosition = useBouquetStore((s) => s.updateItemPosition);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  const [dragging, setDragging] = useState(false);

  function clientToPercent(clientX: number, clientY: number) {
    const el = canvasRef.current;
    if (!el) return { x: item.position.x, y: item.position.y };
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) {
      return { x: item.position.x, y: item.position.y };
    }
    return {
      x: ((clientX - r.left) / r.width) * 100,
      y: ((clientY - r.top) / r.height) * 100,
    };
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    e.stopPropagation();
    if (e.button !== 0) return;

    selectItem(item.instanceId);

    const p = clientToPercent(e.clientX, e.clientY);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: p.x,
      startY: p.y,
      originX: item.position.x,
      originY: item.position.y,
    };

    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;

    const p = clientToPercent(e.clientX, e.clientY);
    const dx = p.x - d.startX;
    const dy = p.y - d.startY;

    updateItemPosition(item.instanceId, {
      x: d.originX + dx,
      y: d.originY + dy,
    });
  }

  function endDrag(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;

    dragRef.current = null;
    setDragging(false);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {}
  }

  return (
    <motion.div
      data-flower-item
      className={`absolute touch-none select-none ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
      style={{
        left: `${item.position.x}%`,
        top: `${item.position.y}%`,
        zIndex: item.zIndex,
      }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      aria-label={`${item.name}, drag to move`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectItem(item.instanceId);
        }
      }}
    >
      <motion.div
        className={`relative h-52 w-32 sm:h-60 sm:w-36 md:h-92 md:w-60`}
        animate={{
          x: "-50%",
          y: dragging ? "-72%" : "-70%",
          rotate: item.rotation,
          scaleX: item.flipX ? -item.scale : item.scale,
          scaleY: item.scale,
        }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
      >
        <Image
          src={item.image}
          alt={item.name}
          fill
          draggable={false}
          className="pointer-events-none object-contain drop-shadow-[0_12px_24px_rgba(26,23,20,0.18)]"
          sizes="160px"
          priority={false}
        />
      </motion.div>
    </motion.div>
  );
}