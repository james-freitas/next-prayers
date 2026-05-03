import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reasonSchema } from "@/lib/validations";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  try {
    const body = await req.json();
    const data = reasonSchema.parse(body);

    // Verify the person belongs to this user
    const person = await prisma.personToPrayerTo.findFirst({
      where: { id: data.personId, userId: session.user.id },
    });
    if (!person) return NextResponse.json({ error: "Pessoa não encontrada." }, { status: 404 });

    const reason = await prisma.reasonsToPray.create({ data });
    return NextResponse.json(reason, { status: 201 });
  } catch (err: unknown) {
    if ((err as { name?: string }).name === "ZodError") {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 422 });
    }
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}
