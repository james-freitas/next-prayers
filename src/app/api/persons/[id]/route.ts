import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });

  const person = await prisma.personToPrayerTo.findFirst({
    where: { id: params.id, userId: session.user.id },
  });

  if (!person) return NextResponse.json({ error: "Não encontrado." }, { status: 404 });

  await prisma.personToPrayerTo.delete({ where: { id: params.id } });
  return new NextResponse(null, { status: 204 });
}
