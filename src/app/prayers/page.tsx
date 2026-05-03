"use client";
import { useEffect, useState } from "react";
import { Plus, BookOpen, Loader2, HandHeart } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { prayerSchema, type PrayerInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

type Reason = { id: string; title: string };
type Person = { id: string; name: string; avatarColor: string; reasonsToPray: Reason[] };
type Prayer = {
  id: string;
  notes?: string | null;
  prayedAt: string;
  person: { id: string; name: string; avatarColor: string };
  reason?: { id: string; title: string } | null;
};

export default function PrayersPage() {
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<PrayerInput>({
    resolver: zodResolver(prayerSchema),
  });

  const personId = watch("personId");

  useEffect(() => {
    Promise.all([
      fetch("/api/prayers").then((r) => r.json()),
      fetch("/api/persons").then((r) => r.json()),
    ]).then(([p, pe]) => {
      setPrayers(p);
      setPersons(pe);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const p = persons.find((p) => p.id === personId) ?? null;
    setSelectedPerson(p);
    setValue("reasonId", undefined);
  }, [personId, persons, setValue]);

  const addPrayer = async (data: PrayerInput) => {
    setSaving(true);
    const res = await fetch("/api/prayers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const newPrayer = await res.json();
    setPrayers((prev) => [newPrayer, ...prev]);
    reset();
    setOpen(false);
    setSaving(false);
  };

  // Group prayers by date
  const grouped = (prayers as Prayer[]).reduce<Record<string, Prayer[]>>((acc, p) => {
    const date = new Date(p.prayedAt).toLocaleDateString("pt-BR", {
      weekday: "long", day: "numeric", month: "long",
    });
    (acc[date] ??= []).push(p);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Orações</h1>
          <p className="mt-1 text-stone-500">Histórico das suas orações registradas</p>
        </div>

        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) reset(); }}>
          <DialogTrigger asChild>
            <Button variant="amber" disabled={persons.length === 0}>
              <Plus className="h-4 w-4" /> Registrar oração
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Registrar oração</DialogTitle>
              <DialogDescription>Por quem você orou agora?</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(addPrayer)} className="space-y-4">
              {/* Person */}
              <div className="space-y-1.5">
                <Label>Pessoa *</Label>
                <Select onValueChange={(v) => setValue("personId", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma pessoa" />
                  </SelectTrigger>
                  <SelectContent>
                    {persons.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <span className="flex items-center gap-2">
                          <span
                            className="inline-flex h-4 w-4 rounded-full"
                            style={{ backgroundColor: p.avatarColor }}
                          />
                          {p.name}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.personId && (
                  <p className="text-xs text-red-600">{errors.personId.message}</p>
                )}
              </div>

              {/* Reason */}
              {selectedPerson && selectedPerson.reasonsToPray.length > 0 && (
                <div className="space-y-1.5">
                  <Label>Motivo (opcional)</Label>
                  <Select onValueChange={(v) => setValue("reasonId", v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um motivo" />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedPerson.reasonsToPray.map((r) => (
                        <SelectItem key={r.id} value={r.id}>{r.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Notes */}
              <div className="space-y-1.5">
                <Label>Notas</Label>
                <Textarea
                  placeholder="O que você orou? (opcional)"
                  {...register("notes")}
                />
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="amber" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                  <HandHeart className="h-4 w-4" /> Registrar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {persons.length === 0 && !loading && (
        <Card>
          <CardContent className="py-10 text-center text-sm text-stone-500">
            Adicione pessoas na aba <strong>Pessoas</strong> antes de registrar orações.
          </CardContent>
        </Card>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-stone-400" />
        </div>
      ) : prayers.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <BookOpen className="mx-auto mb-3 h-10 w-10 text-stone-300" />
            <p className="font-medium text-stone-600">Nenhuma oração registrada</p>
            <p className="mt-1 text-sm text-stone-400">Clique em "Registrar oração" para começar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([date, items]) => (
            <div key={date}>
              <h2 className="mb-3 text-sm font-semibold capitalize text-stone-500">{date}</h2>
              <div className="space-y-2">
                {items.map((prayer) => (
                  <Card key={prayer.id}>
                    <CardContent className="flex items-start gap-4 p-4">
                      <div
                        className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                        style={{ backgroundColor: prayer.person.avatarColor }}
                      >
                        {prayer.person.name[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-medium text-stone-900">{prayer.person.name}</span>
                          {prayer.reason && (
                            <Badge variant="amber">{prayer.reason.title}</Badge>
                          )}
                        </div>
                        {prayer.notes && (
                          <p className="mt-1 text-sm text-stone-500 line-clamp-3">{prayer.notes}</p>
                        )}
                      </div>
                      <time className="shrink-0 text-xs text-stone-400 mt-0.5">
                        {new Date(prayer.prayedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </time>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
