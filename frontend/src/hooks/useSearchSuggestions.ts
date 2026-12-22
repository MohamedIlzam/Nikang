"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useSearchSuggestions(onPick: (value: string) => void) {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleDocumentClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleDocumentClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const openSuggestions = useCallback(() => setIsOpen(true), []);
  const closeSuggestions = useCallback(() => setIsOpen(false), []);

  const handleSelectSuggestion = useCallback(
    (query: string) => {
      onPick(query);
      setIsOpen(false);
    },
    [onPick]
  );

  return {
    isOpen,
    containerRef,
    openSuggestions,
    closeSuggestions,
    handleSelectSuggestion,
  };
}
