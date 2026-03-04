-- ============================================================================
-- Row Level Security (RLS) Policies for Turnly-Chama
-- ============================================================================
-- This file contains all RLS policies to enforce backend authorization
-- Apply these policies in your Supabase SQL Editor or via migrations
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chamas ENABLE ROW LEVEL SECURITY;
ALTER TABLE chama_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE penalties ENABLE ROW LEVEL SECURITY;
ALTER TABLE risk_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE chama_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Helper Functions
-- ============================================================================

-- Function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (
    SELECT role = 'admin'
    FROM auth.users
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is member of a chama
CREATE OR REPLACE FUNCTION is_chama_member(chama_id_param INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM chama_members
    WHERE chama_id = chama_id_param
    AND user_id = auth.uid()::text
    AND status IN ('active', 'pending', 'late')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if user is chama leader
CREATE OR REPLACE FUNCTION is_chama_leader(chama_id_param INTEGER)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM chama_members
    WHERE chama_id = chama_id_param
    AND user_id = auth.uid()::text
    AND role = 'leader'
    AND status IN ('active', 'pending')
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- Profiles Table Policies
-- ============================================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles FOR SELECT
USING (user_id = auth.uid()::text);

-- Users can insert their own profile
CREATE POLICY "Users can insert own profile"
ON profiles FOR INSERT
WITH CHECK (user_id = auth.uid()::text);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (user_id = auth.uid()::text)
WITH CHECK (user_id = auth.uid()::text);

-- Admins can view all profiles
CREATE POLICY "Admins can view all profiles"
ON profiles FOR SELECT
USING (is_admin());

-- Admins can update any profile (for KYC approval)
CREATE POLICY "Admins can update profiles for KYC"
ON profiles FOR UPDATE
USING (is_admin());

-- Chama members can view profiles of other members in their chamas
CREATE POLICY "Chama members can view other member profiles"
ON profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM chama_members cm1
    INNER JOIN chama_members cm2 ON cm1.chama_id = cm2.chama_id
    WHERE cm1.user_id = auth.uid()::text
    AND cm2.user_id = profiles.user_id
  )
);

-- ============================================================================
-- Chamas Table Policies
-- ============================================================================

-- Anyone can view active chamas (for discovery)
CREATE POLICY "Anyone can view active chamas"
ON chamas FOR SELECT
USING (status = 'active');

-- Users can view chamas they created or are members of
CREATE POLICY "Users can view own chamas"
ON chamas FOR SELECT
USING (
  created_by = auth.uid()::text
  OR is_chama_member(id)
);

-- Authenticated users can create chamas
CREATE POLICY "Authenticated users can create chamas"
ON chamas FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND created_by = auth.uid()::text
);

-- Chama creators and leaders can update their chamas
CREATE POLICY "Creators and leaders can update chamas"
ON chamas FOR UPDATE
USING (
  created_by = auth.uid()::text
  OR is_chama_leader(id)
);

-- Admins can view and update all chamas
CREATE POLICY "Admins can manage all chamas"
ON chamas FOR ALL
USING (is_admin());

-- ============================================================================
-- Chama Members Table Policies
-- ============================================================================

-- Members can view other members in their chamas
CREATE POLICY "Members can view chama members"
ON chama_members FOR SELECT
USING (is_chama_member(chama_id));

-- Leaders can add members to their chamas
CREATE POLICY "Leaders can add members"
ON chama_members FOR INSERT
WITH CHECK (is_chama_leader(chama_id));

-- Leaders can update member status
CREATE POLICY "Leaders can update members"
ON chama_members FOR UPDATE
USING (is_chama_leader(chama_id));

-- Admins can manage all members
CREATE POLICY "Admins can manage all members"
ON chama_members FOR ALL
USING (is_admin());

-- ============================================================================
-- Contributions Table Policies
-- ============================================================================

-- Members can view contributions in their chamas
CREATE POLICY "Members can view chama contributions"
ON contributions FOR SELECT
USING (is_chama_member(chama_id));

-- Members can create their own contributions
CREATE POLICY "Members can create own contributions"
ON contributions FOR INSERT
WITH CHECK (
  is_chama_member(chama_id)
  AND EXISTS (
    SELECT 1
    FROM chama_members
    WHERE id = member_id
    AND user_id = auth.uid()::text
  )
);

-- Leaders can update contributions (for verification)
CREATE POLICY "Leaders can update contributions"
ON contributions FOR UPDATE
USING (is_chama_leader(chama_id));

-- Admins can manage all contributions
CREATE POLICY "Admins can manage all contributions"
ON contributions FOR ALL
USING (is_admin());

-- ============================================================================
-- Payouts Table Policies
-- ============================================================================

-- Members can view payouts in their chamas
CREATE POLICY "Members can view chama payouts"
ON payouts FOR SELECT
USING (is_chama_member(chama_id));

-- System can create payouts (via service role)
-- Note: This should be done via service role key, not user auth

-- Admins can manage all payouts
CREATE POLICY "Admins can manage all payouts"
ON payouts FOR ALL
USING (is_admin());

-- Leaders can view payouts for their chamas
CREATE POLICY "Leaders can view chama payouts"
ON payouts FOR SELECT
USING (is_chama_leader(chama_id));

-- ============================================================================
-- Invitations Table Policies
-- ============================================================================

-- Users can view invitations sent to them
CREATE POLICY "Users can view own invitations"
ON invitations FOR SELECT
USING (
  invitee_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  OR inviter_id = auth.uid()::text
);

-- Leaders can create invitations for their chamas
CREATE POLICY "Leaders can create invitations"
ON invitations FOR INSERT
WITH CHECK (
  is_chama_leader(chama_id)
  AND inviter_id = auth.uid()::text
);

-- Users can update invitations sent to them (accept/decline)
CREATE POLICY "Users can update own invitations"
ON invitations FOR UPDATE
USING (
  invitee_email = (SELECT email FROM auth.users WHERE id = auth.uid())
);

-- Admins can manage all invitations
CREATE POLICY "Admins can manage all invitations"
ON invitations FOR ALL
USING (is_admin());

-- ============================================================================
-- Audit Log Table Policies
-- ============================================================================

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
ON audit_log FOR SELECT
USING (is_admin());

-- System can insert audit logs (via service role)
-- Note: Audit log inserts should be done via service role key

-- No one can update or delete audit logs (immutable)
CREATE POLICY "Audit logs are immutable"
ON audit_log FOR UPDATE
USING (false);

CREATE POLICY "Audit logs cannot be deleted"
ON audit_log FOR DELETE
USING (false);

-- ============================================================================
-- Penalties Table Policies
-- ============================================================================

-- Members can view penalties in their chamas
CREATE POLICY "Members can view chama penalties"
ON penalties FOR SELECT
USING (is_chama_member(chama_id));

-- Leaders can create and update penalties
CREATE POLICY "Leaders can manage penalties"
ON penalties FOR ALL
USING (is_chama_leader(chama_id));

-- Admins can manage all penalties
CREATE POLICY "Admins can manage all penalties"
ON penalties FOR ALL
USING (is_admin());

-- ============================================================================
-- Risk Flags Table Policies
-- ============================================================================

-- Only admins can view risk flags
CREATE POLICY "Admins can view risk flags"
ON risk_flags FOR SELECT
USING (is_admin());

-- Only admins can create risk flags
CREATE POLICY "Admins can create risk flags"
ON risk_flags FOR INSERT
WITH CHECK (is_admin());

-- Only admins can update risk flags
CREATE POLICY "Admins can update risk flags"
ON risk_flags FOR UPDATE
USING (is_admin());

-- ============================================================================
-- Chama Settings Table Policies
-- ============================================================================

-- Members can view settings for their chamas
CREATE POLICY "Members can view chama settings"
ON chama_settings FOR SELECT
USING (is_chama_member(chama_id));

-- Leaders can update settings for their chamas
CREATE POLICY "Leaders can update chama settings"
ON chama_settings FOR UPDATE
USING (is_chama_leader(chama_id));

-- Leaders can create settings for their chamas
CREATE POLICY "Leaders can create chama settings"
ON chama_settings FOR INSERT
WITH CHECK (is_chama_leader(chama_id));

-- Admins can manage all settings
CREATE POLICY "Admins can manage all settings"
ON chama_settings FOR ALL
USING (is_admin());

-- ============================================================================
-- Grant necessary permissions
-- ============================================================================

-- Grant usage on schema
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant access to tables for authenticated users
GRANT SELECT, INSERT, UPDATE ON ALL TABLES IN SCHEMA public TO authenticated;

-- Grant sequence usage (for auto-increment IDs)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- Notes
-- ============================================================================
-- 1. Apply these policies in your Supabase SQL Editor
-- 2. Test each policy thoroughly before deploying to production
-- 3. Monitor audit logs for unauthorized access attempts
-- 4. Review and update policies as business requirements change
-- 5. Use service role key for system operations (audit logs, payouts)
-- ============================================================================
