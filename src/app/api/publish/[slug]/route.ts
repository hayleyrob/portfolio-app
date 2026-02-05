import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/publish/:slug - Serve published site HTML
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const project = await prisma.project.findUnique({ where: { slug } });

  if (!project || !project.published || !project.publishedHtml) {
    return NextResponse.json({ error: 'Site not found or not published' }, { status: 404 });
  }

  return new NextResponse(project.publishedHtml, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}
