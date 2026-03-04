# RLS Policies Implementation Guide

## Overview
This document explains how to apply Row Level Security (RLS) policies to your Supabase database.

## Prerequisites
- Supabase project set up
- Database tables created from schema
- Admin access to Supabase dashboard

## Steps to Apply RLS Policies

### 1. Access Supabase SQL Editor
1. Log in to your Supabase dashboard
2. Navigate to **SQL Editor** in the left sidebar
3. Click **New Query**

### 2. Apply the Policies
1. Open `supabase/rls-policies.sql`
2. Copy the entire contents
3. Paste into the SQL Editor
4. Click **Run** to execute

### 3. Verify Policies
After applying, verify that RLS is enabled:

```sql
-- Check if RLS is enabled on all tables
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
AND rowsecurity = true;
```

### 4. Test Policies
Test each policy with different user roles:

#### Test as Regular User
```sql
-- Set user context (replace with actual user ID)
SET request.jwt.claim.sub = 'user-uuid-here';

-- Try to view profiles
SELECT * FROM profiles;

-- Try to view chamas
SELECT * FROM chamas;
```

#### Test as Admin
```sql
-- Set admin context
SET request.jwt.claim.sub = 'admin-uuid-here';

-- Admins should see all records
SELECT * FROM profiles;
SELECT * FROM audit_log;
```

## Policy Summary

### Profiles
- ✅ Users can view/edit own profile
- ✅ Admins can view/edit all profiles
- ✅ Chama members can view other member profiles

### Chamas
- ✅ Anyone can view active chamas
- ✅ Users can view chamas they created or joined
- ✅ Creators/leaders can update their chamas
- ✅ Admins can manage all chamas

### Chama Members
- ✅ Members can view other members in their chamas
- ✅ Leaders can add/update members
- ✅ Admins can manage all members

### Contributions
- ✅ Members can view contributions in their chamas
- ✅ Members can create own contributions
- ✅ Leaders can verify contributions
- ✅ Admins can manage all contributions

### Payouts
- ✅ Members can view payouts in their chamas
- ✅ Admins can manage all payouts
- ✅ System can create payouts (via service role)

### Invitations
- ✅ Users can view invitations sent to them
- ✅ Leaders can create invitations
- ✅ Users can accept/decline invitations
- ✅ Admins can manage all invitations

### Audit Log
- ✅ Only admins can view audit logs
- ✅ Audit logs are immutable (cannot be updated/deleted)
- ✅ System can insert logs (via service role)

### Penalties
- ✅ Members can view penalties in their chamas
- ✅ Leaders can manage penalties
- ✅ Admins can manage all penalties

### Risk Flags
- ✅ Only admins can view/manage risk flags

### Chama Settings
- ✅ Members can view settings
- ✅ Leaders can update settings
- ✅ Admins can manage all settings

## Troubleshooting

### Issue: "permission denied for table X"
**Solution**: Ensure RLS is enabled and policies are applied:
```sql
ALTER TABLE table_name ENABLE ROW LEVEL SECURITY;
```

### Issue: "no policy found for user"
**Solution**: Check if user has proper role in auth.users table:
```sql
SELECT id, email, role FROM auth.users WHERE id = 'user-uuid';
```

### Issue: Policies not working
**Solution**: 
1. Check if user is authenticated: `SELECT auth.uid();`
2. Verify policy conditions match your use case
3. Check helper functions are created

## Security Best Practices

1. **Always use RLS** - Never disable RLS on production tables
2. **Test thoroughly** - Test all policies with different user roles
3. **Principle of least privilege** - Grant minimum necessary permissions
4. **Audit regularly** - Review audit logs for suspicious activity
5. **Use service role carefully** - Only use service role key for system operations

## Next Steps

After applying RLS policies:
1. ✅ Test authentication flows
2. ✅ Test chama creation and management
3. ✅ Test contribution and payout flows
4. ✅ Monitor audit logs
5. ✅ Set up alerts for policy violations
