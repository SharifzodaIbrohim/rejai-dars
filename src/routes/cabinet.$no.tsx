import { createFileRoute } from "@tanstack/react-router";
import { CabinetPage } from "@/components/schedule/cabinet-page";

export const Route = createFileRoute("/cabinet/$no")({
  component: CabinetRoute,
});

function CabinetRoute() {
  const { no } = Route.useParams();
  return <CabinetPage no={no} />;
}
