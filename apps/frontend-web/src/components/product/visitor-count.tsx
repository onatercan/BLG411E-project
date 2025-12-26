"use client";

import { useEffect, useState, useRef } from "react";
import { Users } from "lucide-react";

interface VisitorCountProps {
  productId: string;
}

export function VisitorCount({ productId }: VisitorCountProps) {
  const [viewerCount, setViewerCount] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(`visitor_count_${productId}`);
      if (saved) {
        return parseInt(saved, 10);
      }
      const hashString = (str: string) => {
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
          const char = str.charCodeAt(i);
          hash = ((hash << 5) - hash) + char;
          hash = hash & hash;
        }
        return Math.abs(hash);
      };
      const productHash = hashString(productId);
      const randomCount = (productHash % 21) + 15;
      return randomCount;
    }
    return 20;
  });

  const hasIncremented = useRef<string | null>(null);

  useEffect(() => {
    if (hasIncremented.current === productId) return;
    
    const hashString = (str: string) => {
      let hash = 0;
      for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
      }
      return Math.abs(hash);
    };
    
    const increment = (hashString(productId) % 3) + 1;
    setViewerCount((prev) => {
      const newCount = prev + increment;
      localStorage.setItem(`visitor_count_${productId}`, newCount.toString());
      hasIncremented.current = productId;
      return newCount;
    });
  }, [productId]);

  return (
    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
      <Users className="w-4 h-4 animate-pulse text-blue-500" />
      <span>
        <span className="font-semibold text-gray-900 dark:text-gray-100">{viewerCount}</span>{" "}
        people are viewing this right now
      </span>
    </div>
  );
}

