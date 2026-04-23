# Cloudflare Pages Deployment Guide

## Quick Start

### Prerequisites
- GitHub repository connected to Cloudflare Pages
- Cloudflare account (free tier works)
- Environment variables configured

### Deploy in 3 Steps

1. **Connect Repository**
   ```bash
   # Go to Cloudflare Dashboard → Pages → Create a project
   # Select your GitHub repository
   ```

2. **Configure Build**
   ```yaml
   Build command: npm run build
   Build output directory: dist
   Root directory: /
   ```

3. **Set Environment Variables**
   ```bash
   VITE_SUPABASE_URL=https://hlfjigpwjrxxjowzealr.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=[your-key]
   ```

## Environment Variables

### Required Variables

| Variable | Value | Environment |
|----------|-------|-------------|
| `VITE_SUPABASE_URL` | `https://hlfjigpwjrxxjowzealr.supabase.co` | Production & Preview |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | See `.env` file | Production & Preview |

### Optional Variables

| Variable | Description | Environment |
|----------|-------------|-------------|
| `VITE_SENTRY_DSN` | Error tracking | Production |
| `VITE_ANALYTICS_ID` | Analytics tracking | Production |

## Build Configuration

### Build Settings
```json
{
  "build": {
    "command": "npm run build",
    "destination": "dist",
    "environment": {
      "NODE_VERSION": "18",
      "NPM_VERSION": "9"
    }
  }
}
```

### Production Branch
- **Branch**: `main`
- **URL**: `https://workcentral.pages.dev` (or your custom domain)

### Preview Deployments
- **Branches**: All non-main branches
- **URL**: `https://[branch].[project].pages.dev`

## Custom Domain Setup

### Add Custom Domain
1. Go to **Custom Domains** in Cloudflare Pages
2. Click **Set up a custom domain**
3. Enter your domain (e.g., `workcentral.com`)
4. Follow DNS configuration instructions

### DNS Configuration

#### Option 1: Cloudflare DNS (Recommended)
```
Type: CNAME
Name: @ (or www)
Target: [your-project].pages.dev
Proxy: ✓ Enabled
```

#### Option 2: External DNS
```
Type: CNAME
Name: @ (or www)
Target: [your-project].pages.dev
```

### SSL/TLS
- Automatic SSL provisioning (5-15 minutes)
- Free SSL certificates
- Auto-renewal

## Performance Optimization

### Caching Strategy

**Static Assets** (1 year cache):
```
/assets/*
/fonts/*
/*.js
/*.css
```

**HTML Files** (always fresh):
```
/index.html
/*.html
```

### Page Rules

1. **Cache Everything**:
   - URL: `*yourdomain.com/assets/*`
   - Setting: Cache Level = Cache Everything

2. **Always Online**:
   - URL: `*yourdomain.com/*`
   - Setting: Always Online = On

### Auto Minify
Enable in Cloudflare dashboard:
- ✓ JavaScript
- ✓ CSS
- ✓ HTML

## Security Configuration

### Security Headers
Automatically applied via `_headers` file:
- X-Frame-Options: DENY
- X-Content-Type-Options: nosniff
- X-XSS-Protection: 1; mode=block
- Strict-Transport-Security
- Permissions-Policy

### WAF (Web Application Firewall)
1. Navigate to **Security** → **WAF**
2. Enable **Managed Rulesets**
3. Configure custom rules if needed

### Bot Protection
1. Navigate to **Security** → **Bots**
2. Enable **Bot Fight Mode** (free tier)
3. Configure challenge for suspicious traffic

### Rate Limiting
Protect API endpoints:
```yaml
Rule: Login endpoint protection
Expression: http.request.uri.path contains "/api/auth"
Requests: 5 per minute
Action: Challenge
```

## Monitoring & Analytics

### Web Analytics
- **Real-time metrics**: Requests, bandwidth, errors
- **Core Web Vitals**: LCP, FID, CLS
- **Geographic distribution**: User locations
- **Device types**: Mobile, desktop, tablet

### Alerts
Configure alerts for:
- High error rates (>5%)
- Performance degradation (>3s load time)
- Security threats detected
- Downtime

### Logs
Access deployment logs:
1. Go to **Deployments**
2. Click on deployment
3. View **Build logs** and **Function logs**

## CI/CD Integration

### Automatic Deployments

**Production**:
- Trigger: Push to `main` branch
- Auto-deploy: ✓ Enabled
- Preview: Available at production URL

**Preview**:
- Trigger: Push to any branch
- Auto-deploy: ✓ Enabled
- Preview: Available at branch-specific URL

### GitHub Integration

**Commit Status**:
- ✓ Deployment status shown on commits
- ✓ Preview URL in pull requests
- ✓ Build logs accessible from GitHub

### Deployment Protection

**Branch Protection**:
- Require PR reviews before merging to main
- Require status checks to pass
- Preview deployment must succeed

## Rollback Procedure

### Quick Rollback
1. Go to **Deployments** in Cloudflare dashboard
2. Find previous successful deployment
3. Click **Rollback to this deployment**
4. Confirm rollback

### DNS Rollback
If migrating from another platform:
1. Update DNS records to point to previous platform
2. Wait for DNS propagation (5-15 minutes)
3. Verify traffic is routed correctly

## Cost Optimization

### Free Tier Includes
- ✓ Unlimited requests
- ✓ Unlimited bandwidth
- ✓ 500 builds/month
- ✓ 1 concurrent build
- ✓ Custom domain
- ✓ SSL certificates

### Paid Tier ($20/month)
- Unlimited builds
- 5 concurrent builds
- Access control
- Analytics retention (3 months)

### Expected Costs
- **Most projects**: $0/month (free tier)
- **High-build projects**: $20/month
- **Enterprise**: Custom pricing

## Troubleshooting

### Build Failures

**Problem**: Build fails with dependency errors
```bash
Solution:
1. Verify Node version matches local (18.x)
2. Clear build cache in Cloudflare dashboard
3. Check all dependencies are in package.json
4. Retry deployment
```

### 404 on Routes

**Problem**: Direct navigation to routes returns 404
```bash
Solution:
1. Verify _redirects file exists in /public
2. Content should be: /* /index.html 200
3. Redeploy application
```

### Environment Variables

**Problem**: App can't connect to Supabase
```bash
Solution:
1. Check env vars in Cloudflare dashboard
2. Verify variable names (case-sensitive)
3. Ensure variables set for correct environment
4. Redeploy after adding variables
```

### Slow Performance

**Problem**: Site loading slowly
```bash
Solution:
1. Check cache configuration
2. Enable auto minify
3. Verify assets served from edge
4. Review Cloudflare analytics
```

## Advanced Features

### Cloudflare Workers
Deploy edge functions for:
- A/B testing
- Personalization
- Authentication
- API transformations

**Cost**: $5/month for 10M requests

### Cloudflare Images
Automatic image optimization:
- WebP/AVIF conversion
- Responsive images
- Lazy loading

**Cost**: $5/month for 100K images

### Cloudflare Stream
Video streaming:
- Global CDN delivery
- Adaptive bitrate
- Analytics

**Cost**: $1 per 1,000 minutes

## Support Resources

### Documentation
- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Deployment Guide](https://developers.cloudflare.com/pages/get-started/)
- [Functions](https://developers.cloudflare.com/pages/functions/)

### Community
- [Cloudflare Community](https://community.cloudflare.com)
- [Discord](https://discord.gg/cloudflaredev)
- [GitHub Discussions](https://github.com/cloudflare/workers-sdk/discussions)

### Status
- [Cloudflare Status](https://www.cloudflarestatus.com)

## Migration Checklist

- [ ] Cloudflare account created
- [ ] GitHub repository connected
- [ ] Build settings configured
- [ ] Environment variables set
- [ ] Test deployment successful
- [ ] Custom domain configured (optional)
- [ ] SSL certificate verified
- [ ] Performance optimization enabled
- [ ] Security features configured
- [ ] Monitoring alerts set up
- [ ] Team trained on dashboard
- [ ] Documentation updated

---

**Deployment Status**: Ready
**Last Updated**: 2025-01-17
**Support**: See resources above
