import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { FormField } from "@/components/FormField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema, registerSchema, type AuthValues } from "@/lib/auth-validation";
import { fieldErrors } from "@/lib/validation";
import { cn } from "@/lib/utils";

export type AuthMode = "login" | "register";

type AuthFormProps = {
  /** Resolves with an error or a notice to show, or null when there is nothing to show. */
  onSubmit: (
    mode: AuthMode,
    values: AuthValues,
  ) => Promise<{ error: string } | { notice: string } | null>;
};

const COPY: Record<AuthMode, { title: string; text: string; submit: string }> = {
  login: {
    title: "Dobro došli nazad",
    text: "Prijavite se da biste upravljali rezervacijama.",
    submit: "Prijavi se",
  },
  register: {
    title: "Otvorite nalog",
    text: "Registrujte se e-mail adresom i lozinkom.",
    submit: "Registruj se",
  },
};

export function AuthForm({ onSubmit }: AuthFormProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const copy = COPY[mode];

  function switchMode(next: AuthMode) {
    setMode(next);
    setErrors({});
    setFormError(null);
    setNotice(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setNotice(null);
    const schema = mode === "login" ? loginSchema : registerSchema;
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      const result = await onSubmit(mode, parsed.data);
      if (result && "error" in result) setFormError(result.error);
      if (result && "notice" in result) {
        setNotice(result.notice);
        setPassword("");
      }
    } catch {
      setFormError("Došlo je do greške. Pokušajte ponovo.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1" role="tablist">
        {(["login", "register"] as const).map((item) => (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={mode === item}
            onClick={() => switchMode(item)}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              mode === item
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item === "login" ? "Prijava" : "Registracija"}
          </button>
        ))}
      </div>

      <h2 className="mt-8 text-3xl font-semibold text-foreground">{copy.title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{copy.text}</p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
        <FormField id="email" label="E-mail adresa" error={errors["email"]}>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            aria-invalid={Boolean(errors["email"])}
            placeholder="ime@example.com"
          />
        </FormField>
        <FormField id="password" label="Lozinka" error={errors["password"]}>
          <Input
            id="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            aria-invalid={Boolean(errors["password"])}
          />
        </FormField>

        {formError ? (
          <p
            role="alert"
            className="rounded-lg border border-destructive/20 bg-destructive-soft px-3 py-2.5 text-sm text-destructive"
          >
            {formError}
          </p>
        ) : null}

        {notice ? (
          <p
            role="status"
            className="rounded-lg border border-success/20 bg-success-soft px-3 py-2.5 text-sm text-success"
          >
            {notice}
          </p>
        ) : null}

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {copy.submit}
        </Button>
      </form>
    </div>
  );
}
