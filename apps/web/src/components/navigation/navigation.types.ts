export interface DashboardNavItem {
  label: string;
  href: string;
  icon: string;
  exact?: boolean;
}

export interface DashboardNavGroup {
  label?: string;
  items: DashboardNavItem[];
}

export interface DashboardSidebarProps {
  organizationName: string;
  groups: DashboardNavGroup[];
}
