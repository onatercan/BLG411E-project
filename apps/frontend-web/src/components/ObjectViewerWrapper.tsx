"use client";

import React, { useRef, useEffect } from "react";
import ObjectViewer, { ObjectViewerOptions } from "../lib/ObjectViewer";

export default function ObjectViewerWrapper({
  modelName, scale, customization
}: ObjectViewerOptions) {
  // containerRef will hold the div element
  const containerRef = useRef<HTMLDivElement | null>(null);

  // viewerRef will hold the ObjectViewer instance
  const viewerRef = useRef<ObjectViewer | null>(null);

  // init
  useEffect(() => {
    if (containerRef.current) {
      viewerRef.current = new ObjectViewer(containerRef.current, {
        modelName, scale, customization
      });
    }

    return () => {
      viewerRef.current?.destroy();
    };
  }, []);

  // handle scale update
  useEffect(() => {
    if (scale === undefined) return;

    if (viewerRef.current) {
      viewerRef.current.updateScale(scale);
    }
  }, [scale])

  // handle customization update
  useEffect(() => {
    if (viewerRef.current) {
      // TODO: Handle customization changes
    }
  }, [customization])

  // handle window resize
  useEffect(() => {
    const handleResize = () => viewerRef.current?.onWindowResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return <div ref={containerRef} style={{ width: "100%", height: "100%" }} />;
}
