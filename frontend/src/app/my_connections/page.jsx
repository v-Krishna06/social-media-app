import DashboardLayout from "@/layout/DashboardLayout/page";
import UserLayout from "@/layout/UserLayout/page";
import React from "react";

export default function MyConnectionsPage() {
  return (
    <UserLayout>
      <DashboardLayout>
        <div>
          <h1>My Connections</h1>
        </div>
      </DashboardLayout>
    </UserLayout>
  );
}
