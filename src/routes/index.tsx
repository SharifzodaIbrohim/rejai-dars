import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/schedule/home-page";

export const Route = createFileRoute("/")({ component: HomePage });
