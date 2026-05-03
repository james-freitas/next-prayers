import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { prayerSchema } from "@/lib/validations";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const prayers = await prisma.prayer.findMany({
    where: { userId: session.user.id },
    include: {
      person: { select: { id: true, name: true, avatarColor: true } },
      reason: { select: { id: true, title: true } },
    },
    orderBy: { prayedAt: "desc" },
    take: 100,
  });

  return NextResponse.json(prayers);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  try {
    const body = await req.json();
    const data = prayerSchema.parse(body);

    // Verify person ownership
    const person = await prisma.personToPrayerTo.findFirst({
      where: { id: data.personId, userId: session.user.id },
    });
    if (!person) return NextResponse.json({ error: "Pessoa não encontrada." }, { status: 404 });

    const prayer = await prisma.prayer.create({
      data: { ...data, userId: session.user.id },
      include: {
        person: { select: { id: true, name: true, avatarColor: true } },
        reason: { select: { id: true, title: true } },
      },
    });

    return NextResponse.json(prayer, { status: 201 });
  } catch (err: unknown) {
    if ((err as { name?: string }).name === "ZodError") {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 422 });
    }
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
