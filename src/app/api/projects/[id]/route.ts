import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/projects/:id - Get a single project with full data
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  return NextResponse.json({
    ...project,
    canvasData: JSON.parse(project.canvasData),
    settings: JSON.parse(project.settings),
  });
}

// PUT /api/projects/:id - Update project (save canvas data)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();

  const data: Record<string, unknown> = {};
  if (body.name !== undefined) data.name = body.name;
  if (body.canvasData !== undefined) data.canvasData = JSON.stringify(body.canvasData);
  if (body.settings !== undefined) data.settings = JSON.stringify(body.settings);
  if (body.publishedHtml !== undefined) data.publishedHtml = body.publishedHtml;
  if (body.published !== undefined) {
    data.published = body.published;
    if (body.published) data.publishedAt = new Date();
  }

  const project = await prisma.project.update({ where: { id }, data });
  return NextResponse.json({
    ...project,
    canvasData: JSON.parse(project.canvasData),
    settings: JSON.parse(project.settings),
  });
}

// DELETE /api/projects/:id
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
