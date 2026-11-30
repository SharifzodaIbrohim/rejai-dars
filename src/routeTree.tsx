import { createRootRoute, createRoute, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSchedule } from "@/lib/schedule/store";
import { HomePage } from "@/components/schedule/home-page";
import { AdminPage } from "@/components/schedule/admin-page";
import { CabinetPage } from "@/components/schedule/cabinet-page";

const rootRoute = createRootRoute({
  component: function Root() {
    useEffect(() => {
      void useSchedule.persist.rehydrate();
    }, []);
    return (
      <div className="min-h-screen bg-paper text-ink antialiased">
        <Outlet />
      </div>
    );
  },
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminPage,
});

const cabinetRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/cabinet/$no",
  component: function Cabinet() {
    const { no } = cabinetRoute.useParams();
    return <CabinetPage no={no} />;
  },
});

export const routeTree = rootRoute.addChildren([indexRoute, adminRoute, cabinetRoute]);
