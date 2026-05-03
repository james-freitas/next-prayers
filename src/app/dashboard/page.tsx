import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { Users, BookOpen, CalendarDays, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

type RecentPrayer = {
  id: string;
  prayedAt: Date;
  person: { name: string; avatarColor: string };
  reason: { title: string } | null;
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const [personsCount, prayersCount, recentPrayers] = await Promise.all([
    prisma.personToPrayerTo.count({ where: { userId } }),
    prisma.prayer.count({ where: { userId } }),
    prisma.prayer.findMany({
      where: { userId },
      take: 5,
      orderBy: { prayedAt: "desc" },
      include: {
        person: { select: { name: true, avatarColor: true } },
        reason: { select: { title: true } },
      },
    }) as Promise<RecentPrayer[]>,
  ]);

  const stats = [
    { label: "Pessoas", value: personsCount, icon: Users, href: "/persons" },
    { label: "Orações registradas", value: prayersCount, icon: BookOpen, href: "/prayers" },
  ];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-stone-900">
          {greeting}, {session?.user.name?.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-stone-500">
          {new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        {stats.map(({ label, value, icon: Icon, href }) => (
          <Link key={label} href={href}>
            <Card className="group cursor-pointer transition-shadow hover:shadow-md">
              <CardContent className="flex items-center gap-4 p-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 group-hover:bg-amber-100 transition-colors">
                  <Icon className="h-6 w-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-stone-900">{value}</p>
                  <p className="text-sm text-stone-500">{label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Recent prayers */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-stone-900">Orações recentes</h2>
          <Button asChild variant="ghost" size="sm">
            <Link href="/prayers" className="flex items-center gap-1">
              Ver todas <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {recentPrayers.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <CalendarDays className="mx-auto mb-3 h-10 w-10 text-stone-300" />
              <p className="font-medium text-stone-600">Nenhuma oração registrada ainda</p>
              <p className="mt-1 text-sm text-stone-400">
                Adicione pessoas e comece a registrar suas orações.
              </p>
              <Button asChild className="mt-4" variant="amber">
                <Link href="/persons">Adicionar pessoa</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {recentPrayers.map((p) => (
              <Card key={p.id} className="overflow-hidden">
                <CardContent className="flex items-center gap-4 p-4">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: p.person.avatarColor }}
                  >
                    {p.person.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-stone-900 truncate">{p.person.name}</p>
                    {p.reason && (
                      <Badge variant="amber" className="mt-0.5">{p.reason.title}</Badge>
                    )}
                  </div>
                  <time className="shrink-0 text-xs text-stone-400">
                    {new Date(p.prayedAt).toLocaleDateString("pt-BR")}
                  </time>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
