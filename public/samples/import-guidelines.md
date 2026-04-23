# Bulk Import Guidelines

## File Format Requirements

- **File Type**: CSV (Comma Separated Values) only
- **Encoding**: UTF-8 recommended
- **File Size**: Maximum 10MB per file
- **Records**: Maximum 1000 records per import

## Staff Members Import

### Required Fields
- `email` - Must be unique and valid email format
- `first_name` - Employee's first name
- `last_name` - Employee's last name

### Optional Fields
- `role` - Options: member, manager, admin, super_admin
- `team_role` - Options: sales_team, hr_team, it_team, finance_team, support_team, legal_team, executive_team
- `department` - Free text department name
- `position` - Job title/position
- `employee_id` - Unique employee identifier
- `start_date` - Format: YYYY-MM-DD
- `phone` - International format recommended (+234-xxx-xxx-xxxx)
- `salary` - Numeric value only (no currency symbols)

### Important Notes
- Creates user accounts with temporary passwords
- Sends welcome emails to new staff
- Default role is 'member' if not specified

## Internal Leads Import

### Required Fields
- `email` - Must be unique and valid email format
- `name` - Full name of the lead

### Optional Fields
- `company` - Company/organization name
- `phone` - Contact phone number
- `source` - How the lead was acquired (website, referral, linkedin, google_ads, trade_show, etc.)
- `status` - Options: new, contacted, qualified, lost
- `priority` - Options: low, medium, high
- `notes` - Additional information about the lead

## Customers Import

### Required Fields
- `business_name` - Company/business name
- `email` - Primary contact email

### Optional Fields
- `contact_person` - Primary contact name
- `phone` - Business phone number
- `address` - Business address (single line format)
- `type` - Options: enterprise, medium_business, small_business, individual
- `status` - Options: active, inactive, pending, suspended
- `tags` - Comma-separated tags (in quotes if multiple: "tag1,tag2,tag3")

## Data Validation Rules

### Email Validation
- Must be valid email format
- Must be unique within the system
- Duplicates will be skipped with warning

### Date Formats
- Use YYYY-MM-DD format (e.g., 2024-01-15)
- Invalid dates will cause record rejection

### Phone Numbers
- International format recommended: +234-xxx-xxx-xxxx
- No strict validation but consistent format helps

### Required Field Validation
- All required fields must have values
- Empty required fields will cause record rejection

## Best Practices

1. **Test Small Batches**: Start with 10-50 records to test your format
2. **Clean Data First**: Remove duplicates and validate data before import
3. **Consistent Formatting**: Use the same date and phone formats throughout
4. **Backup Data**: Keep original files as backup
5. **Review Mappings**: Double-check field mappings before import

## Common Issues

### Import Failures
- Missing required fields
- Invalid email formats
- Duplicate emails
- Invalid date formats
- File encoding issues

### Solutions
- Use UTF-8 encoding when saving CSV
- Validate emails before import
- Check for hidden characters or extra spaces
- Use Excel "Save As" CSV UTF-8 format

## After Import

- Review import results and error reports
- Send welcome emails to new staff members
- Verify role assignments and permissions
- Update any missing information manually

## Support

If you encounter issues during import:
1. Check the validation errors in the preview step
2. Review these guidelines
3. Contact system administrator for assistance