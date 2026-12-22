"use client";

import { useIsFetching, useIsMutating } from "@tanstack/react-query";

const GlobelLoader = () => {
  const isFetching = useIsFetching({
    predicate: (query) => !query.meta?.isPolling,
  });
  const isMutating = useIsMutating({
    predicate: (query) => !query.meta?.isGenerate,
  });

  if (!isFetching && !isMutating) return null;

  return (
    <section className="fixed inset-0 isolate z-50 bg-black/40 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 flex items-center justify-center ">
      <h2 className="text-3xl text-primary-foreground animate-pulse">✦</h2>
    </section>
  );
};

export default GlobelLoader;
