"use client";
import { useEffect, useState } from "react";
import { Plus, Trash2, Users, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { personSchema, reasonSchema, type PersonInput, type ReasonInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription,
} from "@/components/ui/dialog";

type Reason = { id: string; title: string; description?: string | null; isActive: boolean };
type Person = {
  id: string;
  name: string;
  description?: string | null;
  avatarColor: string;
  reasonsToPray: Reason[];
  _count: { prayers: number };
};

const COLORS = ["#f59e0b","#10b981","#6366f1","#ef4444","#8b5cf6","#0ea5e9","#f97316","#ec4899"];

export default function PersonsPage() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [openAdd, setOpenAdd] = useState(false);
  const [openReason, setOpenReason] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Person form
  const personForm = useForm<PersonInput>({
    resolver: zodResolver(personSchema),
    defaultValues: { avatarColor: COLORS[0] },
  });

  // Reason form
  const reasonForm = useForm<ReasonInput>({ resolver: zodResolver(reasonSchema) });

  const fetchPersons = async () => {
    const res = await fetch("/api/persons");
    const data = await res.json();
    setPersons(data);
    setLoading(false);
  };

  useEffect(() => { fetchPersons(); }, []);

  const addPerson = async (data: PersonInput) => {
    setSaving(true);
    await fetch("/api/persons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    await fetchPersons();
    personForm.reset({ avatarColor: COLORS[0] });
    setOpenAdd(false);
    setSaving(false);
  };

  const deletePerson = async (id: string) => {
    if (!confirm("Remover esta pessoa?")) return;
    await fetch(`/api/persons/${id}`, { method: "DELETE" });
    setPersons((prev) => prev.filter((p) => p.id !== id));
  };

  const addReason = async (data: ReasonInput) => {
    setSaving(true);
    await fetch("/api/persons/reasons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    await fetchPersons();
    reasonForm.reset();
    setOpenReason(null);
    setSaving(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pessoas</h1>
          <p className="mt-1 text-stone-500">Gerencie as pessoas pelas quais você ora</p>
        </div>

        <Dialog open={openAdd} onOpenChange={setOpenAdd}>
          <DialogTrigger asChild>
            <Button variant="amber">
              <Plus className="h-4 w-4" /> Adicionar
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nova pessoa</DialogTitle>
              <DialogDescription>Adicione uma pessoa pela qual deseja orar</DialogDescription>
            </DialogHeader>
            <form onSubmit={personForm.handleSubmit(addPerson)} className="space-y-4">
              <div className="space-y-1.5">
                <Label>Nome *</Label>
                <Input placeholder="Nome da pessoa" {...personForm.register("name")} />
                {personForm.formState.errors.name && (
                  <p className="text-xs text-red-600">{personForm.formState.errors.name.message}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label>Descrição</Label>
                <Textarea placeholder="Contexto opcional..." {...personForm.register("description")} />
              </div>
              <div className="space-y-1.5">
                <Label>Cor do avatar</Label>
                <div className="flex gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => personForm.setValue("avatarColor", c)}
                      className="h-7 w-7 rounded-full border-2 transition-transform hover:scale-110"
                      style={{
                        backgroundColor: c,
                        borderColor: personForm.watch("avatarColor") === c ? "#1c1917" : "transparent",
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setOpenAdd(false)}>Cancelar</Button>
                <Button type="submit" variant="amber" disabled={saving}>
                  {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-stone-400" />
        </div>
      ) : persons.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Users className="mx-auto mb-3 h-10 w-10 text-stone-300" />
            <p className="font-medium text-stone-600">Nenhuma pessoa adicionada</p>
            <p className="mt-1 text-sm text-stone-400">Clique em "Adicionar" para começar.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {persons.map((person) => (
            <Card key={person.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
                    style={{ backgroundColor: person.avatarColor }}
                  >
                    {person.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base">{person.name}</CardTitle>
                    {person.description && (
                      <p className="mt-0.5 text-sm text-stone-500 line-clamp-2">{person.description}</p>
                    )}
                    <div className="mt-1.5 flex items-center gap-2">
                      <Badge variant="secondary">{person._count.prayers} orações</Badge>
                      <Badge variant="outline">{person.reasonsToPray.length} motivos</Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 text-stone-400 hover:text-red-600"
                    onClick={() => deletePerson(person.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="pt-0 space-y-2">
                {/* Reasons */}
                {person.reasonsToPray.length > 0 && (
                  <div>
                    <button
                      onClick={() => setExpanded(expanded === person.id ? null : person.id)}
                      className="flex items-center gap-1 text-xs font-medium text-stone-500 hover:text-stone-800"
                    >
                      {expanded === person.id ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                      Ver motivos de oração
                    </button>
                    {expanded === person.id && (
                      <ul className="mt-2 space-y-1">
                        {person.reasonsToPray.map((r) => (
                          <li key={r.id} className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm">
                            <span className="mt-0.5 text-amber-500">✦</span>
                            <span className="font-medium text-stone-800">{r.title}
                              {r.description && <span className="ml-1 font-normal text-stone-500">— {r.description}</span>}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* Add reason */}
                <Dialog open={openReason === person.id} onOpenChange={(o) => { setOpenReason(o ? person.id : null); reasonForm.reset({ personId: person.id }); }}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="text-xs text-stone-400 hover:text-stone-700 px-0">
                      <Plus className="h-3.5 w-3.5" /> Adicionar motivo
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Motivo de oração</DialogTitle>
                      <DialogDescription>Para {person.name}</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={reasonForm.handleSubmit(addReason)} className="space-y-4">
                      <input type="hidden" {...reasonForm.register("personId")} value={person.id} />
                      <div className="space-y-1.5">
                        <Label>Título *</Label>
                        <Input placeholder="Ex: Saúde, Família..." {...reasonForm.register("title")} />
                        {reasonForm.formState.errors.title && (
                          <p className="text-xs text-red-600">{reasonForm.formState.errors.title.message}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label>Detalhes</Label>
                        <Textarea placeholder="Descreva o motivo..." {...reasonForm.register("description")} />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setOpenReason(null)}>Cancelar</Button>
                        <Button type="submit" variant="amber" disabled={saving}>
                          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Salvar
                        </Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
