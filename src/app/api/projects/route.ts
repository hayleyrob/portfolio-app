import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/projects - List all projects
export async function GET() {
  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      name: true,
      slug: true,
      published: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json(projects);
}

// POST /api/projects - Create a new project
export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name } = body;

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  // Ensure unique slug
  let finalSlug = slug;
  let counter = 1;
  while (await prisma.project.findUnique({ where: { slug: finalSlug } })) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }

  const project = await prisma.project.create({
    data: {
      name,
      slug: finalSlug,
      canvasData: '[]',
      settings: JSON.stringify({ width: 1440, height: 900, backgroundColor: '#ffffff' }),
    },
  });

  return NextResponse.json(project, { status: 201 });
}
