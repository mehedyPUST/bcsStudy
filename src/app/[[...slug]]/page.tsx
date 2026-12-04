import type { Metadata } from 'next';
import { WorkspaceApp } from '@/src/components/WorkspaceShell';
import {
  buildWorkspacePathAndTitle,
  parseWorkspaceUrl,
} from '@/src/lib/workspaceRoutes';

interface WorkspacePageProps {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
  searchParams,
}: WorkspacePageProps): Promise<Metadata> {
  const { slug } = await params;
  const query = await searchParams;
  const pathname = slug && slug.length > 0 ? `/${slug.join('/')}` : '/';
  const parsed = parseWorkspaceUrl(pathname, query);
  const { title, description } = buildWorkspacePathAndTitle(parsed);

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
    },
  };
}

export default async function WorkspacePage({
  params,
  searchParams,
}: WorkspacePageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const pathname = slug && slug.length > 0 ? `/${slug.join('/')}` : '/';
  const initialRoute = parseWorkspaceUrl(pathname, query);

  return <WorkspaceApp initialRoute={initialRoute} />;
}
