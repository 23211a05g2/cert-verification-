import { useState, useEffect } from "react";
import { Link } from "react-router";
import { 
  Plus, 
  Trash2, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock,
  ArrowLeft,
  RefreshCw,
  LogOut,
  Loader2
} from "lucide-react";
import { Button } from "@/react-app/components/ui/button";
import { Input } from "@/react-app/components/ui/input";
import { Label } from "@/react-app/components/ui/label";
import { Card } from "@/react-app/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/react-app/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/react-app/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/react-app/components/ui/select";
import { Badge } from "@/react-app/components/ui/badge";

interface Certificate {
  id: number;
  certificateId: string;
  recipientName: string;
  courseName: string;
  issuingOrganization: string;
  issueDate: string;
  expiryDate: string | null;
  status: "valid" | "expired" | "revoked";
}

export default function AdminPage() {
  // authentication removed; stub variables
  const user = null;
  const isPending = false;
  const redirectToLogin = () => {};
  const logout = () => {};
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    recipientName: "",
    courseName: "",
    issuingOrganization: "",
    issueDate: "",
    expiryDate: "",
  });

  // Load Google Fonts
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const fetchCertificates = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/admin/certificates");
      if (response.status === 401) {
        return;
      }
      const data = await response.json();
      setCertificates(data.certificates);
    } catch (error) {
      console.error("Failed to fetch certificates:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    if (user) {
      fetchCertificates();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/admin/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.status === 401) {
        redirectToLogin();
        return;
      }

      if (response.ok) {
        setFormData({
          recipientName: "",
          courseName: "",
          issuingOrganization: "",
          issueDate: "",
          expiryDate: "",
        });
        setIsDialogOpen(false);
        fetchCertificates();
      }
    } catch (error) {
      console.error("Failed to create certificate:", error);
    }

    setIsSubmitting(false);
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await fetch(`/api/admin/certificates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      fetchCertificates();
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this certificate?")) return;

    try {
      await fetch(`/api/admin/certificates/${id}`, { method: "DELETE" });
      fetchCertificates();
    } catch (error) {
      console.error("Failed to delete certificate:", error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "valid":
        return (
          <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
            <CheckCircle className="w-3 h-3 mr-1" />
            Valid
          </Badge>
        );
      case "expired":
        return (
          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
            <Clock className="w-3 h-3 mr-1" />
            Expired
          </Badge>
        );
      case "revoked":
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
            <XCircle className="w-3 h-3 mr-1" />
            Revoked
          </Badge>
        );
      default:
        return null;
    }
  };

  // Loading state
  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  // Login screen
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 flex items-center justify-center">
        <div className="max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="w-7 h-7 text-primary-foreground" />
              </div>
            </div>
            <h1 
              className="text-3xl font-bold text-primary mb-2"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Admin Login
            </h1>
            <p className="text-muted-foreground">
              Sign in to manage certificates
            </p>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg p-8 border border-slate-200">
            <Button 
              onClick={redirectToLogin}
              className="w-full h-12 text-base bg-primary hover:bg-primary/90"
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign in with Google
            </Button>
          </div>
          
          <div className="text-center mt-6">
            <Link to="/" className="text-sm text-primary hover:underline">
              ← Back to verification
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                <Shield className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <h1 
                  className="text-2xl font-bold text-primary"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  CertVerify
                </h1>
                <p className="text-xs text-muted-foreground">Admin Panel</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground hidden sm:block">
                {user.email}
              </span>
              <Button variant="outline" size="sm" onClick={logout}>
                <LogOut className="w-4 h-4 sm:mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
              <Link to="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h2 
              className="text-3xl font-bold text-foreground"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Manage Certificates
            </h2>
            <p className="text-muted-foreground mt-1">
              Create, view, and manage all certificates in the system
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={fetchCertificates} disabled={isLoading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gold hover:bg-gold/90 text-gold-foreground">
                  <Plus className="w-4 h-4 mr-2" />
                  New Certificate
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                  <DialogTitle 
                    className="text-xl"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Create New Certificate
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="recipientName">Recipient Name *</Label>
                    <Input
                      id="recipientName"
                      value={formData.recipientName}
                      onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="courseName">Course / Program Name *</Label>
                    <Input
                      id="courseName"
                      value={formData.courseName}
                      onChange={(e) => setFormData({ ...formData, courseName: e.target.value })}
                      placeholder="Web Development Certification"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="issuingOrganization">Issuing Organization *</Label>
                    <Input
                      id="issuingOrganization"
                      value={formData.issuingOrganization}
                      onChange={(e) => setFormData({ ...formData, issuingOrganization: e.target.value })}
                      placeholder="TechSkills Academy"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="issueDate">Issue Date *</Label>
                      <Input
                        id="issueDate"
                        type="date"
                        value={formData.issueDate}
                        onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expiryDate">Expiry Date</Label>
                      <Input
                        id="expiryDate"
                        type="date"
                        value={formData.expiryDate}
                        onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={isSubmitting}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {isSubmitting ? "Creating..." : "Create Certificate"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-3 gap-4 mb-8">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{certificates.filter(c => c.status === "valid").length}</p>
                <p className="text-sm text-muted-foreground">Valid</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{certificates.filter(c => c.status === "expired").length}</p>
                <p className="text-sm text-muted-foreground">Expired</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{certificates.filter(c => c.status === "revoked").length}</p>
                <p className="text-sm text-muted-foreground">Revoked</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Certificates Table */}
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="font-semibold">Certificate ID</TableHead>
                <TableHead className="font-semibold">Recipient</TableHead>
                <TableHead className="font-semibold hidden md:table-cell">Course</TableHead>
                <TableHead className="font-semibold hidden lg:table-cell">Organization</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Loading certificates...
                  </TableCell>
                </TableRow>
              ) : certificates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No certificates found. Create your first one!
                  </TableCell>
                </TableRow>
              ) : (
                certificates.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell className="font-mono text-sm">{cert.certificateId}</TableCell>
                    <TableCell className="font-medium">{cert.recipientName}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{cert.courseName}</TableCell>
                    <TableCell className="hidden lg:table-cell text-muted-foreground">{cert.issuingOrganization}</TableCell>
                    <TableCell>
                      <Select
                        value={cert.status}
                        onValueChange={(value) => handleStatusChange(cert.id, value)}
                      >
                        <SelectTrigger className="w-32 h-8">
                          <SelectValue>{getStatusBadge(cert.status)}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="valid">
                            <div className="flex items-center">
                              <CheckCircle className="w-3 h-3 mr-2 text-emerald-600" />
                              Valid
                            </div>
                          </SelectItem>
                          <SelectItem value="expired">
                            <div className="flex items-center">
                              <Clock className="w-3 h-3 mr-2 text-amber-600" />
                              Expired
                            </div>
                          </SelectItem>
                          <SelectItem value="revoked">
                            <div className="flex items-center">
                              <XCircle className="w-3 h-3 mr-2 text-red-600" />
                              Revoked
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(cert.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </Card>
      </main>
    </div>
  );
}
