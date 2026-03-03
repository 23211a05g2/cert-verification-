import { CheckCircle2, XCircle, Award, Calendar, User, Building2, GraduationCap } from "lucide-react";
import { Card } from "@/react-app/components/ui/card";

export interface CertificateData {
  id: string;
  recipientName: string;
  courseName: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate?: string;
  status: "valid" | "expired" | "revoked";
}

interface CertificateCardProps {
  certificate: CertificateData | null;
  notFound?: boolean;
}

export function CertificateCard({ certificate, notFound }: CertificateCardProps) {
  if (notFound) {
    return (
      <Card className="max-w-2xl mx-auto p-8 bg-red-50 border-2 border-red-200">
        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center mb-4">
            <XCircle className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-2xl font-bold text-red-700 mb-2">Certificate Not Found</h3>
          <p className="text-red-600">
            The certificate ID you entered does not exist in our system. Please check the ID and try again.
          </p>
        </div>
      </Card>
    );
  }

  if (!certificate) return null;

  const statusConfig = {
    valid: {
      icon: CheckCircle2,
      bg: "bg-emerald-50",
      border: "border-emerald-300",
      iconBg: "bg-emerald-100",
      iconColor: "text-emerald-600",
      textColor: "text-emerald-700",
      label: "Valid Certificate",
    },
    expired: {
      icon: XCircle,
      bg: "bg-amber-50",
      border: "border-amber-300",
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      textColor: "text-amber-700",
      label: "Expired Certificate",
    },
    revoked: {
      icon: XCircle,
      bg: "bg-red-50",
      border: "border-red-300",
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      textColor: "text-red-700",
      label: "Revoked Certificate",
    },
  };

  const config = statusConfig[certificate.status];
  const StatusIcon = config.icon;

  return (
    <Card className={`max-w-2xl mx-auto overflow-hidden border-2 ${config.border} ${config.bg}`}>
      {/* Status Banner */}
      <div className={`px-6 py-4 ${config.iconBg} border-b ${config.border}`}>
        <div className="flex items-center justify-center gap-3">
          <StatusIcon className={`w-7 h-7 ${config.iconColor}`} />
          <span className={`text-xl font-bold ${config.textColor}`}>{config.label}</span>
        </div>
      </div>

      {/* Certificate Details */}
      <div className="p-8">
        {/* Certificate ID Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-full">
            <Award className="w-4 h-4 text-slate-500" />
            <span className="font-mono text-sm text-slate-600">{certificate.id}</span>
          </div>
        </div>

        {/* Main Info */}
        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Recipient Name</p>
              <p className="text-xl font-semibold text-foreground">{certificate.recipientName}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gold/20 flex items-center justify-center shrink-0">
              <GraduationCap className="w-6 h-6 text-gold-foreground" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Course / Program</p>
              <p className="text-xl font-semibold text-foreground">{certificate.courseName}</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
              <Building2 className="w-6 h-6 text-slate-600" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">Issuing Organization</p>
              <p className="text-xl font-semibold text-foreground">{certificate.issuingOrganization}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Issue Date</p>
                <p className="font-medium">{certificate.issueDate}</p>
              </div>
            </div>
            {certificate.expiryDate && (
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-xs text-muted-foreground">Expiry Date</p>
                  <p className="font-medium">{certificate.expiryDate}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
