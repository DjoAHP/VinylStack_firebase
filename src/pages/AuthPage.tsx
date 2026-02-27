import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Disc3 } from "lucide-react";
import { toast } from "sonner";

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const { signIn, signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        // Connexion
        await signIn(email, password);
        toast.success("Connecté avec succès !");
      } else {
        // Inscription
        await signUp(email, password);
        toast.success("Vérifiez votre email pour confirmer votre inscription.");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="glass-card w-full max-w-sm p-8 animate-scale-in">
        <div className="flex flex-col items-center mb-8">
          <Disc3 className="h-12 w-12 text-primary mb-3 animate-[spin_8s_linear_infinite]" />
          <h1 className="text-3xl font-display font-bold text-gradient">
            VinylStack
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Votre collection de vinyles
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          <Button type="submit" className="w-full" disabled={loading}>
            {loading
              ? "Chargement..."
              : isLogin
                ? "Se connecter"
                : "S'inscrire"}
          </Button>
        </form>

        <div className="mt-4 text-center text-sm text-muted-foreground">
          {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}{" "}
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="ml-1 text-primary hover:underline font-medium"
          >
            {isLogin ? "S'inscrire" : "Se connecter"}
          </button>
        </div>

        {/* Optionnel : bouton connexion anonyme */}
        {/* <Button
          variant="secondary"
          className="mt-6 w-full"
          disabled={loading}
          onClick={async () => {
            try {
              setLoading(true);
              await signInAnonymous?.(); // si tu as cette méthode dans useAuth
              toast.success("Connecté en mode invité !");
            } catch (err: any) {
              toast.error(err.message || "Erreur");
            } finally {
              setLoading(false);
            }
          }}
        >
          Connexion invité
        </Button> */}
      </div>
    </div>
  );
}
