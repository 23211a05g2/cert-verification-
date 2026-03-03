import { useState, useEffect } from "react";
import { Shield, Award, CheckCircle, Lock } from "lucide-react";
import { VerificationForm } from "@/react-app/components/VerificationForm";
import { CertificateCard, CertificateData } from "@/react-app/components/CertificateCard";

export default function HomePage() {
  const [certificate, setCertificate] = useState<CertificateData | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // Load Google Fonts
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const handleVerify = async (certificateId: string) => {
    setIsLoading(true);
    setNotFound(false);
    setCertificate(null);
    setHasSearched(true);

    try {
      const response = await fetch(`/api/certificates/${encodeURIComponent(certificateId)}`);
      
      if (response.status === 404) {
        setNotFound(true);
      } else if (response.ok) {
        const data = await response.json();
        setCertificate(data);
      } else {
        setNotFound(true);
      }
    } catch {
      setNotFound(true);
    }
    
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Decorative Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary-foreground" />
            </div>
            <h1 
              className="text-2xl font-bold text-primary"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              CertVerify
            </h1>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative">
        <section className="container mx-auto px-4 pt-16 pb-12">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold/10 rounded-full mb-6">
              <Lock className="w-4 h-4 text-gold-foreground" />
              <span className="text-sm font-medium text-gold-foreground">Secure & Trusted Verification</span>
            </div>
            <h2 
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary mb-6 leading-tight"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Verify Certificate
              <br />
              <span className="text-gold">Authenticity</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-xl mx-auto">
              Enter a certificate ID to instantly verify its authenticity and view detailed information about the credential.
            </p>
          </div>

          {/* Verification Form */}
          <VerificationForm onVerify={handleVerify} isLoading={isLoading} />

          {/* Demo Hint */}
          <p className="text-center text-sm text-muted-foreground mt-4">
            Try: <span className="font-mono bg-slate-100 px-2 py-1 rounded">CERT-2024-001</span>,{" "}
            <span className="font-mono bg-slate-100 px-2 py-1 rounded">CERT-2023-042</span>, or{" "}
            <span className="font-mono bg-slate-100 px-2 py-1 rounded">CERT-2022-189</span>
          </p>
        </section>

        {/* Results Section */}
        {hasSearched && (
          <section className="container mx-auto px-4 pb-16">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CertificateCard certificate={certificate} notFound={notFound} />
            </div>
          </section>
        )}

        {/* Trust Indicators */}
        {!hasSearched && (
          <section className="container mx-auto px-4 py-16">
            <div className="grid sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Secure System</h3>
                <p className="text-sm text-muted-foreground">
                  Protected verification system with encrypted data storage
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-gold/20 flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-gold-foreground" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Instant Results</h3>
                <p className="text-sm text-muted-foreground">
                  Get verification results in seconds with complete details
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">Trusted by Many</h3>
                <p className="text-sm text-muted-foreground">
                  Used by organizations worldwide to verify credentials
                </p>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="relative border-t border-slate-200 bg-white/50 backdrop-blur-sm py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground mb-2">
            © {new Date().getFullYear()} CertVerify. All rights reserved.
          </p>
          <a 
            href="/admin" 
            className="text-sm text-primary hover:underline"
          >
            Admin Panel →
          </a>
        </div>
      </footer>
    </div>
  );
}
