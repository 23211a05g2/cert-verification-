import { Hono } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import {
  exchangeCodeForSessionToken,
  getOAuthRedirectUrl,
  authMiddleware,
  deleteSession,
  SESSION_TOKEN_COOKIE_NAME,
} from "@getmocha/users-service/backend";

const app = new Hono<{ Bindings: Env }>();

// ============ AUTH ROUTES ============

// Get OAuth redirect URL
app.get("/api/oauth/google/redirect_url", async (c) => {
  const redirectUrl = await getOAuthRedirectUrl("google", {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });
  return c.json({ redirectUrl }, 200);
});

// Exchange code for session token
app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: c.env.MOCHA_USERS_SERVICE_API_URL,
    apiKey: c.env.MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

// Get current user
app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

// Logout
app.get("/api/logout", async (c) => {
  const sessionToken = getCookie(c, SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === "string") {
    await deleteSession(sessionToken, {
      apiUrl: c.env.USERS_SERVICE_API_URL,
      apiKey: c.env.USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, SESSION_TOKEN_COOKIE_NAME, "", {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// ============ PUBLIC CERTIFICATE ROUTES ============

// Verify a certificate by ID (public)
app.get("/api/certificates/:certificateId", async (c) => {
  const certificateId = c.req.param("certificateId").toUpperCase();
  
  const result = await c.env.DB.prepare(
    `SELECT 
      certificate_id,
      recipient_name,
      course_name,
      issuing_organization,
      issue_date,
      expiry_date,
      status
    FROM certificates 
    WHERE certificate_id = ?`
  ).bind(certificateId).first();
  
  if (!result) {
    return c.json({ error: "Certificate not found" }, 404);
  }
  
  return c.json({
    id: result.certificate_id,
    recipientName: result.recipient_name,
    courseName: result.course_name,
    issuingOrganization: result.issuing_organization,
    issueDate: formatDate(result.issue_date as string),
    expiryDate: result.expiry_date ? formatDate(result.expiry_date as string) : null,
    status: result.status,
  });
});

// ============ PROTECTED ADMIN ROUTES ============

// List all certificates (protected)
app.get("/api/admin/certificates", authMiddleware, async (c) => {
  const results = await c.env.DB.prepare(
    `SELECT 
      id,
      certificate_id,
      recipient_name,
      course_name,
      issuing_organization,
      issue_date,
      expiry_date,
      status,
      created_at
    FROM certificates 
    ORDER BY created_at DESC`
  ).all();
  
  return c.json({
    certificates: results.results.map((row) => ({
      id: row.id,
      certificateId: row.certificate_id,
      recipientName: row.recipient_name,
      courseName: row.course_name,
      issuingOrganization: row.issuing_organization,
      issueDate: formatDate(row.issue_date as string),
      expiryDate: row.expiry_date ? formatDate(row.expiry_date as string) : null,
      status: row.status,
      createdAt: row.created_at,
    })),
  });
});

// Create a new certificate (protected)
app.post("/api/admin/certificates", authMiddleware, async (c) => {
  const body = await c.req.json();
  const { recipientName, courseName, issuingOrganization, issueDate, expiryDate } = body;
  
  if (!recipientName || !courseName || !issuingOrganization || !issueDate) {
    return c.json({ error: "Missing required fields" }, 400);
  }
  
  // Generate a unique certificate ID
  const year = new Date().getFullYear();
  const countResult = await c.env.DB.prepare(
    `SELECT COUNT(*) as count FROM certificates WHERE certificate_id LIKE ?`
  ).bind(`CERT-${year}-%`).first();
  
  const count = (countResult?.count as number) || 0;
  const certificateId = `CERT-${year}-${String(count + 1).padStart(3, "0")}`;
  
  await c.env.DB.prepare(
    `INSERT INTO certificates (certificate_id, recipient_name, course_name, issuing_organization, issue_date, expiry_date, status)
     VALUES (?, ?, ?, ?, ?, ?, 'valid')`
  ).bind(certificateId, recipientName, courseName, issuingOrganization, issueDate, expiryDate || null).run();
  
  return c.json({ certificateId, message: "Certificate created successfully" }, 201);
});

// Update certificate status (protected)
app.patch("/api/admin/certificates/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  const body = await c.req.json();
  const { status } = body;
  
  if (!status || !["valid", "expired", "revoked"].includes(status)) {
    return c.json({ error: "Invalid status. Must be 'valid', 'expired', or 'revoked'" }, 400);
  }
  
  await c.env.DB.prepare(
    `UPDATE certificates SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`
  ).bind(status, id).run();
  
  return c.json({ message: "Certificate updated successfully" });
});

// Delete a certificate (protected)
app.delete("/api/admin/certificates/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  
  await c.env.DB.prepare(`DELETE FROM certificates WHERE id = ?`).bind(id).run();
  
  return c.json({ message: "Certificate deleted successfully" });
});

// Helper function to format dates
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default app;
