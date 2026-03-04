# Admin Dashboard User Guide

## Overview

The Turnly admin dashboard provides comprehensive platform management capabilities including API configuration, white-labeling, and system monitoring.

## Accessing the Admin Dashboard

1. Navigate to `/admin` in your browser
2. Only users with the `admin` role can access this portal
3. Non-admin users will see an "Access Denied" message

## Dashboard Sections

### 1. Dashboard Tab

**Overview Statistics:**
- Total Chamas count
- Active volume (total contributions)
- Pending KYC requests
- System uptime

**Recent Activity:**
- View recent Chama activity
- Monitor contribution volumes
- Check Chama statuses

### 2. API Configuration Tab

Configure third-party integrations:

#### M-Pesa Configuration
- **Consumer Key**: Your M-Pesa API consumer key
- **Consumer Secret**: Your M-Pesa API consumer secret
- **Business Short Code**: Your M-Pesa business number
- **Passkey**: M-Pesa Lipa Na M-Pesa passkey
- **Callback URL**: URL for M-Pesa payment callbacks
- **API URL**: Sandbox or production URL
- **Environment**: Toggle between sandbox/production

**Testing:** Click "Test Connection" to verify M-Pesa credentials

#### Email/SMTP Configuration
- **SMTP Host**: Your email server (e.g., smtp.gmail.com)
- **SMTP Port**: Usually 587 for TLS
- **SMTP Username**: Email account username
- **SMTP Password**: Email account password
- **From Email**: Email address for outgoing messages
- **From Name**: Display name for emails

**Testing:** Click "Send Test Email" to verify configuration

#### Supabase Configuration
- Read-only display of current Supabase credentials
- These are configured via environment variables

### 3. White Label Settings Tab

Customize platform branding:

#### Platform Branding
- **Platform Name**: Custom name for your deployment
- **Primary Color**: Main brand color (hex code)
- **Secondary Color**: Accent color (hex code)
- **Logo URL (Light)**: URL to light mode logo
- **Logo URL (Dark)**: URL to dark mode logo
- **Favicon URL**: URL to favicon

#### Contact Information
- **Support Email**: Customer support email
- **Support Phone**: Customer support phone number
- **Company Address**: Physical address

#### Legal Documents
- **Terms of Service**: Platform terms and conditions
- **Privacy Policy**: Data privacy policy
- **Data Protection Agreement**: GDPR/data protection compliance

### 4. Chamas Tab

View and manage all Chamas:
- Complete list of all Chamas
- View member counts
- Monitor contribution amounts
- Check Chama statuses
- See creation dates

### 5. KYC Queue Tab

Manage KYC verification requests:
- Review pending KYC submissions
- View uploaded documents
- Approve or reject verifications
- Assign KYC tiers (Basic, Enhanced, Advanced)

### 6. Payouts Tab

Manage payout approvals:
- Review pending payout requests
- Verify payout amounts
- Approve or reject payouts
- Monitor payout status

## Database Setup

### Initial Migration

Run the admin configuration migration in Supabase SQL Editor:

```sql
-- Located at: supabase/migrations/admin_config_tables.sql
```

This creates:
- `platform_config` table for API and system settings
- `white_label_settings` table for branding
- RLS policies for admin-only access
- Default configuration values

### Row Level Security

- Only users with `role = 'admin'` can modify configurations
- White label settings are publicly readable (for branding)
- Platform config is admin-only

## Configuration Best Practices

### Security
1. **Never commit API keys** to version control
2. **Use sandbox credentials** for testing
3. **Rotate credentials** regularly
4. **Enable 2FA** for admin accounts

### M-Pesa Setup
1. Start with sandbox environment
2. Test connection before going live
3. Verify callback URL is accessible
4. Monitor transaction logs

### Email Configuration
1. Use dedicated email account
2. Enable "Less secure app access" if using Gmail
3. Consider using SendGrid or similar for production
4. Test email delivery regularly

### White-Labeling
1. Use high-quality logos (PNG with transparency)
2. Choose accessible color combinations
3. Test branding on both light and dark modes
4. Keep legal documents up to date

## Troubleshooting

### API Configuration Not Saving
- Check admin role is assigned
- Verify database RLS policies are applied
- Check browser console for errors

### M-Pesa Connection Test Failing
- Verify credentials are correct
- Check environment (sandbox vs production)
- Ensure API URL is correct
- Verify callback URL is accessible

### Email Test Failing
- Check SMTP credentials
- Verify port number (usually 587 or 465)
- Check firewall settings
- Enable "Less secure apps" for Gmail

### White Label Changes Not Appearing
- Refresh the page after saving
- Clear browser cache
- Check if changes were saved successfully

## Support

For technical support:
- Email: support@turnly.co.ke
- Phone: +254700000000

For white-labeling inquiries:
- Contact: Upeo Africa Technologies
