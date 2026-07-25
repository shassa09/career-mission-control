import { HomeClient } from "@/components/home-client";

/**
 * Server entry point — intentionally thin.
 * All interactivity lives in HomeClient (a client component).
 */
export default function HomePage() {
  return <HomeClient />;
}
