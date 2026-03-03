import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/react-app/components/ui/input";
import { Button } from "@/react-app/components/ui/button";

interface VerificationFormProps {
  onVerify: (certificateId: string) => void;
  isLoading?: boolean;
}

export function VerificationForm({ onVerify, isLoading }: VerificationFormProps) {
  const [certificateId, setCertificateId] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (certificateId.trim()) {
      onVerify(certificateId.trim().toUpperCase());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Enter Certificate ID (e.g., CERT-2024-001)"
            value={certificateId}
            onChange={(e) => setCertificateId(e.target.value.toUpperCase())}
            className="pl-12 h-14 text-lg bg-white border-2 border-slate-200 focus:border-gold rounded-xl shadow-sm"
          />
        </div>
        <Button 
          type="submit" 
          disabled={isLoading || !certificateId.trim()}
          className="h-14 px-8 text-lg font-semibold bg-gold hover:bg-gold/90 text-gold-foreground rounded-xl shadow-lg shadow-gold/25 transition-all hover:shadow-xl hover:shadow-gold/30"
        >
          {isLoading ? "Verifying..." : "Verify"}
        </Button>
      </div>
    </form>
  );
}
