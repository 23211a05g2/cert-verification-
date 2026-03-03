
CREATE TABLE certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  certificate_id TEXT NOT NULL UNIQUE,
  recipient_name TEXT NOT NULL,
  course_name TEXT NOT NULL,
  issuing_organization TEXT NOT NULL,
  issue_date DATE NOT NULL,
  expiry_date DATE,
  status TEXT NOT NULL DEFAULT 'valid',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_certificates_certificate_id ON certificates(certificate_id);
CREATE INDEX idx_certificates_status ON certificates(status);

-- Seed some sample certificates
INSERT INTO certificates (certificate_id, recipient_name, course_name, issuing_organization, issue_date, expiry_date, status) VALUES
('CERT-2024-001', 'Sarah Johnson', 'Advanced Web Development Certification', 'TechSkills Academy', '2024-01-15', '2027-01-15', 'valid'),
('CERT-2023-042', 'Michael Chen', 'Project Management Professional', 'Global PM Institute', '2023-03-08', '2024-03-08', 'expired'),
('CERT-2022-189', 'Emily Rodriguez', 'Data Science Fundamentals', 'DataPro Learning Center', '2022-09-20', NULL, 'revoked');
