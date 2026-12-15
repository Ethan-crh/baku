"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { AuthShell, FormError, translateError } from "@/components/AuthForm";
import BakuLoader from "@/components/BakuLoader";
import { MailIcon } from "@/components/Icons";
import { useToast } from "@/components/Toast";

/** Page où arrive le lien envoyé par email (à autoriser dans Supabase). */
export const RESET_PATH = "/nouveau-mot-de-passe";

const MIN_PASSWORD = 8;

/**
 * Étape 1 : l'utilisateur saisit son email et reçoit un lien.
 * Le même message s'affiche que le compte existe ou non, pour ne pas révéler
 * quelles adresses sont inscrites.
 */
export function ResetRequestForm() {
  const { supabase } = useAuth();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${RESET_PATH}`,
    });
    setSubmitting(false);
    // Seules les erreurs qui ne disent rien du compte sont montrées.
    if (error && /rate limit|too many|fetch|valid email|invalid format/i.test(error.message)) {
      setError(translateError(error.message));
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell>
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
            <MailIcon size={26} />
          </span>
          <h1 className="section-title mt-5 text-[26px]">Vérifie ta boîte mail</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Si un compte existe pour{" "}
            <span className="font-medium text-ink">{email}</span>, un lien pour
            choisir un nouveau mot de passe vient d&apos;être envoyé. Ouvre-le
            dans ce navigateur.
          </p>
          <Link href="/login" className="btn btn-primary mt-7">
            Retour à la connexion
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="text-center">
        <h1 className="section-title text-[28px]">Mot de passe oublié</h1>
        <p className="mt-1.5 text-[15px] text-muted">
          Indique ton email : tu recevras un lien pour en choisir un nouveau.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
        <div className="float-field">
          <input
            id="reset-email"
            type="email"
            autoComplete="email"
            placeholder=" "
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
            required
          />
          <label htmlFor="reset-email">Adresse email</label>
        </div>

        {error && <FormError>{error}</FormError>}

        <button type="submit" disabled={submitting} className="btn btn-primary btn-lg mt-3 w-full">
          {submitting ? "Envoi…" : "Recevoir le lien"}
        </button>
      </form>

      <p className="mt-7 text-center text-[14px] text-muted">
        <Link href="/login" className="link font-medium">
          Retour à la connexion
        </Link>
      </p>
    </AuthShell>
  );
}

/**
 * Étape 2 : le lien de l'email ouvre cette page avec un code, que le client
 * Supabase échange contre une session. L'utilisateur choisit alors son
 * nouveau mot de passe.
 */
export function NewPasswordForm() {
  const router = useRouter();
  const toast = useToast();
  const { supabase, user, loading } = useAuth();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirmation) {
      setError("Les deux mots de passe ne sont pas identiques.");
      return;
    }
    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);
    if (error) {
      setError(translateError(error.message));
      return;
    }
    toast.success("Ton mot de passe a été changé.");
    router.replace("/mes-listes");
  }

  if (loading) {
    return (
      <AuthShell>
        <BakuLoader className="mx-auto" />
      </AuthShell>
    );
  }

  if (!user) {
    return (
      <AuthShell>
        <div className="text-center">
          <h1 className="section-title text-[26px]">Lien invalide</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Ce lien a expiré, a déjà servi, ou a été ouvert dans un autre
            navigateur que celui où tu l&apos;as demandé.
          </p>
          <Link href="/mot-de-passe-oublie" className="btn btn-primary mt-7">
            Demander un nouveau lien
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell>
      <div className="text-center">
        <h1 className="section-title text-[28px]">Nouveau mot de passe</h1>
        <p className="mt-1.5 text-[15px] text-muted">
          Pour le compte <span className="text-ink">{user.email}</span>.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-3">
        <div className="float-field">
          <input
            id="new-password"
            type="password"
            autoComplete="new-password"
            placeholder=" "
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="field"
            required
            minLength={MIN_PASSWORD}
          />
          <label htmlFor="new-password">
            Nouveau mot de passe ({MIN_PASSWORD} caractères min.)
          </label>
        </div>
        <div className="float-field">
          <input
            id="new-password-confirmation"
            type="password"
            autoComplete="new-password"
            placeholder=" "
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
            className="field"
            required
            minLength={MIN_PASSWORD}
          />
          <label htmlFor="new-password-confirmation">Confirmation</label>
        </div>

        {error && <FormError>{error}</FormError>}

        <button type="submit" disabled={submitting} className="btn btn-primary btn-lg mt-3 w-full">
          {submitting ? "Enregistrement…" : "Enregistrer"}
        </button>
      </form>
    </AuthShell>
  );
}
