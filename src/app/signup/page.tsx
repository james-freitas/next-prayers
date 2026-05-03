"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Hand, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signupSchema, type SignupInput } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupInput) => {
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const json = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(json.error ?? "Erro ao cadastrar.");
      return;
    }
    router.push("/login?registered=1");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-stone-50 to-parchment-100 px-4">
      <div className="w-full max-w-sm animate-fade-in">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500 shadow-lg">
            <Hand className="h-6 w-6 text-white" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-stone-900">Prayers</h1>
          <p className="mt-1 text-sm text-stone-500">Crie sua conta gratuita</p>
        </div>

        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Criar conta</CardTitle>
            <CardDescription>Preencha os dados para começar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {[
                { id: "name", label: "Nome", placeholder: "Seu nome", type: "text" },
                { id: "email", label: "Email", placeholder: "seu@email.com", type: "email" },
                { id: "password", label: "Senha", placeholder: "••••••", type: "password" },
                { id: "confirmPassword", label: "Confirmar senha", placeholder: "••••••", type: "password" },
              ].map(({ id, label, placeholder, type }) => (
                <div key={id} className="space-y-1.5">
                  <Label htmlFor={id}>{label}</Label>
                  <Input
                    id={id}
                    type={type}
                    placeholder={placeholder}
                    {...register(id as keyof SignupInput)}
                  />
                  {errors[id as keyof SignupInput] && (
                    <p className="text-xs text-red-600">
                      {errors[id as keyof SignupInput]?.message}
                    </p>
                  )}
                </div>
              ))}

              {error && (
                <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
              )}

              <Button type="submit" className="w-full" disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? "Cadastrando…" : "Criar conta"}
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-stone-500">
              Já tem conta?{" "}
              <Link href="/login" className="font-medium text-stone-900 underline underline-offset-4">
                Entrar
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
