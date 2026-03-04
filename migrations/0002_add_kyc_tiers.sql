ALTER TABLE profiles ADD COLUMN kyc_tier INTEGER DEFAULT 1;
ALTER TABLE profiles ADD COLUMN kyc_approved_by VARCHAR;
ALTER TABLE profiles ADD COLUMN kyc_approved_at TIMESTAMP;
ALTER TABLE profiles ADD COLUMN signature_url TEXT;
