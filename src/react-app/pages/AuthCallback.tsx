import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Shield, Loader2 } from "lucide-react";

export default function AuthCallbackPage() {
  // authentication logic removed; implement your own or navigate directly
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  // TODO: replace with real authentication exchange
  useEffect(() => {
    navigate("/admin");
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center">
            <Shield className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 
            className="text-3xl font-bold text-primary"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            CertVerify
          </h1>
        </div>
        
        {error ? (
          <div className="text-red-600">
            <p className="mb-4">{error}</p>
            <a href="/admin" className="text-primary hover:underline">
              Try again
            </a>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-muted-foreground">Completing login...</p>
          </div>
        )}
      </div>
    </div>
  );
}
