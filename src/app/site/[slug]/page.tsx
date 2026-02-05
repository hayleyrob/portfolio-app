import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublishedSitePage({ params }: PageProps) {
  const { slug } = await params;

  const project = await prisma.project.findUnique({
    where: { slug },
  });

  if (!project || !project.published || !project.publishedHtml) {
    notFound();
  }

  // Render the published HTML directly
  return (
    <html>
      <head>
        <title>{project.name}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={`${project.name} - Built with Portfolio Builder`} />
      </head>
      <body
        dangerouslySetInnerHTML={{ __html: project.publishedHtml }}
        suppressHydrationWarning
      />
    </html>
  );
}

// Generate metadata for the page
export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;

  const project = await prisma.project.findUnique({
    where: { slug },
    select: { name: true },
  });

  return {
    title: project?.name || 'Published Site',
  };
}
