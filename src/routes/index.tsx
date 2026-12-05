import { createFileRoute } from "@tanstack/react-router";
import { DarkroomApp } from "@/components/darkroom/darkroom-app";
import { PINS } from "@/lib/archive";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ascend — a darkroom for culture" },
      { name: "description", content: "A spatial moodboard for niche culture: rare sound, literature, brutalist spaces, design objects and cinema." },
      { property: "og:title", content: "ascend — a darkroom for culture" },
      { property: "og:description", content: "A spatial moodboard for niche culture. Move your light through the dark." },
    ],
  }),
  component: () => <DarkroomApp initialPins={PINS} />,
});
