-- ============================================================================
-- Admin Configuration Tables Migration
-- ============================================================================
-- Creates tables for platform configuration and white-labeling
-- Run this in Supabase SQL Editor
-- ============================================================================

-- Platform Configuration Table
-- Stores all platform-wide configuration values
CREATE TABLE IF NOT EXISTS platform_config (
    id SERIAL PRIMARY KEY,
    key VARCHAR(255) NOT NULL UNIQUE,
    value TEXT,
    category VARCHAR(50), -- 'api', 'branding', 'security', 'business'
    is_encrypted BOOLEAN DEFAULT false,
    description TEXT,
    updated_by VARCHAR(255),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- White Label Settings Table
-- Stores branding and customization settings
CREATE TABLE IF NOT EXISTS white_label_settings (
    id SERIAL PRIMARY KEY,
    platform_name TEXT DEFAULT 'Turnly',
    logo_url TEXT,
    logo_dark_url TEXT,
    favicon_url TEXT,
    primary_color VARCHAR(7) DEFAULT '#10b981', -- Emerald-500
    secondary_color VARCHAR(7) DEFAULT '#0ea5e9', -- Sky-500
    support_email VARCHAR(255),
    support_phone VARCHAR(20),
    company_address TEXT,
    social_links JSONB DEFAULT '{}',
    terms_of_service TEXT,
    privacy_policy TEXT,
    data_protection_agreement TEXT,
    updated_by VARCHAR(255),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_at TIMESTAMP DEFAULT NOW()
);

-- Insert default white label settings
INSERT INTO white_label_settings (
    platform_name,
    primary_color,
    secondary_color,
    support_email,
    support_phone
) VALUES (
    'Turnly',
    '#10b981',
    '#0ea5e9',
    'support@turnly.co.ke',
    '+254700000000'
) ON CONFLICT DO NOTHING;

-- Insert default platform configurations
INSERT INTO platform_config (key, value, category, description) VALUES
    -- API Configuration
    ('mpesa.consumer_key', '', 'api', 'M-Pesa Consumer Key'),
    ('mpesa.consumer_secret', '', 'api', 'M-Pesa Consumer Secret'),
    ('mpesa.shortcode', '', 'api', 'M-Pesa Business Short Code'),
    ('mpesa.passkey', '', 'api', 'M-Pesa Passkey'),
    ('mpesa.callback_url', '', 'api', 'M-Pesa Callback URL'),
    ('mpesa.api_url', 'https://sandbox.safaricom.co.ke', 'api', 'M-Pesa API URL'),
    ('mpesa.environment', 'sandbox', 'api', 'M-Pesa Environment (sandbox/production)'),
    
    -- Email Configuration
    ('email.smtp_host', '', 'api', 'SMTP Host'),
    ('email.smtp_port', '587', 'api', 'SMTP Port'),
    ('email.smtp_user', '', 'api', 'SMTP Username'),
    ('email.smtp_password', '', 'api', 'SMTP Password'),
    ('email.from_email', 'noreply@turnly.co.ke', 'api', 'From Email Address'),
    ('email.from_name', 'Turnly', 'api', 'From Name'),
    
    -- Security Settings
    ('security.session_timeout', '3600', 'security', 'Session timeout in seconds'),
    ('security.password_min_length', '8', 'security', 'Minimum password length'),
    ('security.require_2fa', 'false', 'security', 'Require 2FA for all users'),
    ('security.max_login_attempts', '5', 'security', 'Maximum login attempts before lockout'),
    
    -- Business Rules
    ('business.min_contribution', '100', 'business', 'Minimum contribution amount (KES)'),
    ('business.max_contribution', '1000000', 'business', 'Maximum contribution amount (KES)'),
    ('business.default_late_fee_percentage', '5', 'business', 'Default late fee percentage'),
    ('business.min_chama_members', '2', 'business', 'Minimum members to activate Chama'),
    ('business.max_chama_members', '100', 'business', 'Maximum members per Chama'),
    
    -- General Settings
    ('general.timezone', 'Africa/Nairobi', 'general', 'Platform timezone'),
    ('general.currency', 'KES', 'general', 'Default currency'),
    ('general.date_format', 'DD/MM/YYYY', 'general', 'Date format'),
    ('general.language', 'en', 'general', 'Default language')
ON CONFLICT (key) DO NOTHING;

-- ============================================================================
-- Row Level Security Policies
-- ============================================================================

-- Enable RLS
ALTER TABLE platform_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE white_label_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view platform config
CREATE POLICY "Admins can view platform config"
ON platform_config FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM auth.users
        WHERE id = auth.uid()
        AND raw_user_meta_data->>'role' = 'admin'
    )
);

-- Only admins can update platform config
CREATE POLICY "Admins can update platform config"
ON platform_config FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM auth.users
        WHERE id = auth.uid()
        AND raw_user_meta_data->>'role' = 'admin'
    )
);

-- Only admins can insert platform config
CREATE POLICY "Admins can insert platform config"
ON platform_config FOR INSERT
WITH CHECK (
    EXISTS (
        SELECT 1 FROM auth.users
        WHERE id = auth.uid()
        AND raw_user_meta_data->>'role' = 'admin'
    )
);

-- Everyone can view white label settings (for branding)
CREATE POLICY "Anyone can view white label settings"
ON white_label_settings FOR SELECT
USING (true);

-- Only admins can update white label settings
CREATE POLICY "Admins can update white label settings"
ON white_label_settings FOR UPDATE
USING (
    EXISTS (
        SELECT 1 FROM auth.users
        WHERE id = auth.uid()
        AND raw_user_meta_data->>'role' = 'admin'
    )
);

-- ============================================================================
-- Indexes for Performance
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_platform_config_key ON platform_config(key);
CREATE INDEX IF NOT EXISTS idx_platform_config_category ON platform_config(category);

-- ============================================================================
-- Grant Permissions
-- ============================================================================

GRANT SELECT ON platform_config TO authenticated;
GRANT SELECT, INSERT, UPDATE ON platform_config TO authenticated;

GRANT SELECT ON white_label_settings TO anon;
GRANT SELECT ON white_label_settings TO authenticated;
GRANT SELECT, INSERT, UPDATE ON white_label_settings TO authenticated;

-- ============================================================================
-- Comments
-- ============================================================================

COMMENT ON TABLE platform_config IS 'Stores platform-wide configuration values';
COMMENT ON TABLE white_label_settings IS 'Stores branding and white-labeling settings';

COMMENT ON COLUMN platform_config.is_encrypted IS 'Indicates if the value is encrypted (for sensitive data)';
COMMENT ON COLUMN platform_config.category IS 'Configuration category: api, branding, security, business, general';
