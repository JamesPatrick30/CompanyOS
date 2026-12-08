
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  params: Promise<{
    slug: string;
  }>;
}

export async function OrganizationContent({
  children,
  params,
}: Props) {
  const { slug } = await params;

  return (
    <div data-organization={slug}>
      {children}
    </div>
  );
}
