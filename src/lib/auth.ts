import { missingSupabaseMessage, supabase } from "@/lib/supabase";
import type { AuthValues } from "@/lib/auth-validation";

export type AuthResult = { error: string } | { notice: string } | null;

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Pogrešna e-mail adresa ili lozinka.",
  email_not_confirmed:
    "E-mail adresa još nije potvrđena. Otvorite link iz poruke koju smo vam poslali.",
  user_already_exists: "Nalog sa ovom e-mail adresom već postoji. Prijavite se.",
  email_exists: "Nalog sa ovom e-mail adresom već postoji. Prijavite se.",
  weak_password: "Lozinka je preslaba. Izaberite dužu ili složeniju lozinku.",
  email_address_invalid: "E-mail adresa nije prihvaćena. Provjerite da li je ispravna.",
  signup_disabled: "Registracija trenutno nije omogućena.",
  email_provider_disabled: "Prijava e-mail adresom trenutno nije omogućena.",
  over_email_send_rate_limit: "Poslato je previše poruka. Sačekajte malo pa pokušajte ponovo.",
  over_request_rate_limit: "Previše pokušaja. Sačekajte malo pa pokušajte ponovo.",
};

const FALLBACK = "Došlo je do greške. Pokušajte ponovo.";

/** Serbian message for a Supabase Auth error code. */
export function authErrorMessage(code: string | undefined): string {
  return (code ? MESSAGES[code] : undefined) ?? FALLBACK;
}

export async function signIn({ email, password }: AuthValues): Promise<AuthResult> {
  if (!supabase) return { error: missingSupabaseMessage };
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  return error ? { error: authErrorMessage(error.code) } : null;
}

export async function signUp({ email, password }: AuthValues): Promise<AuthResult> {
  if (!supabase) return { error: missingSupabaseMessage };
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin },
  });
  if (error) return { error: authErrorMessage(error.code) };
  // With e-mail confirmation on, an already registered address comes back without identities.
  if (data.user && data.user.identities?.length === 0) {
    return { error: authErrorMessage("user_already_exists") };
  }
  if (!data.session) {
    return {
      notice:
        "Nalog je otvoren. Potvrdite e-mail adresu putem linka koji smo vam poslali, pa se prijavite.",
    };
  }
  return null;
}

export async function signOut(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export type SessionUser = { id: string; email: string };

/** The signed-in user, checked with the auth server; null when signed out. */
export async function getCurrentUser(): Promise<SessionUser | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, email: data.user.email ?? "" };
}

export async function hasSession(): Promise<boolean> {
  if (!supabase) return false;
  const { data } = await supabase.auth.getSession();
  return data.session !== null;
}

export function onAuthChange(
  callback: (event: "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED") => void,
): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
      callback(event);
    }
  });
  return () => data.subscription.unsubscribe();
}
