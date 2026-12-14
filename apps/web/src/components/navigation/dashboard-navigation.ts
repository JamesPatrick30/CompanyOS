import type { DashboardNavGroup } from "./navigation.types";

export function getDashboardNavigation(
  organizationId: string,
): DashboardNavGroup[] {
  const base = `/${organizationId}`;

  return [
    {
      items: [
        {
          label: "Overview",
          href: `${base}/dashboard`,
          icon: "layout-dashboard",
          exact: true,
        },
      ],
    },
    {
      label: "Workspace",
      items: [
        {
          label: "Departments",
          href: `${base}/departments`,
          icon: "building-2",
        },
        {
          label: "Memberships",
          href: `${base}/memberships`,
          icon: "users",
        },
        {
          label: "Projects",
          href: `${base}/projects`,
          icon: "briefcase-business",
        },
        {
          label: "Tasks",
          href: `${base}/tasks`,
          icon: "clipboard-list",
        },
        {
          label: "Calendar",
          href: `${base}/calendar`,
          icon: "calendar-days",
        },
      ],
    },
    {
      label: "Administration",
      items: [
        {
          label: "Settings",
          href: `${base}/settings`,
          icon: "settings",
        },
      ],
    },
  ];
}
