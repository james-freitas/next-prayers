import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { personSchema } from "@/lib/validations";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const persons = await prisma.personToPrayerTo.findMany({
    where: { userId: session.user.id },
    include: {
      reasonsToPray: { where: { isActive: true } },
      _count: { select: { prayers: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(persons);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  try {
    const body = await req.json();
    const data = personSchema.parse(body);

    const person = await prisma.personToPrayerTo.create({
      data: { ...data, userId: session.user.id },
      include: { reasonsToPray: true, _count: { select: { prayers: true } } },
    });

    return NextResponse.json(person, { status: 201 });
  } catch (err: unknown) {
    if ((err as { name?: string }).name === "ZodError") {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 422 });
    }
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
