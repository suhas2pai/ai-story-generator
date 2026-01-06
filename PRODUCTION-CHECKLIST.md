# Production Deployment Checklist

Use this checklist before deploying to production.

## Security

- [ ] Generate new JWT_SECRET (not using default)
- [ ] Rotate OpenAI API key if previously exposed
- [ ] Remove any hardcoded credentials
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure proper CORS settings
- [ ] Set NODE_ENV=production
- [ ] Review and update rate limits
- [ ] Set up firewall rules
- [ ] Disable debug mode/verbose logging

## Configuration

- [ ] Backend .env configured with production values
- [ ] Frontend .env points to production backend
- [ ] Database path is persistent
- [ ] FRONTEND_URL matches actual frontend domain
- [ ] All required environment variables set

## Testing

- [ ] Test user registration
- [ ] Test user login
- [ ] Test story generation
- [ ] Test character creation
- [ ] Test text-to-speech
- [ ] Test admin dashboard
- [ ] Test on mobile devices
- [ ] Test error handling
- [ ] Verify rate limiting works

## Infrastructure

- [ ] Set up monitoring/logging
- [ ] Configure automated backups
- [ ] Set up uptime monitoring
- [ ] Configure alerts for errors
- [ ] Plan for scaling (if needed)
- [ ] Document server access

## Database

- [ ] Database has proper permissions
- [ ] Backup strategy in place
- [ ] Tested database restore process
- [ ] Create initial admin user

## Performance

- [ ] Frontend build optimized (minified)
- [ ] Gzip compression enabled
- [ ] Static assets cached properly
- [ ] API response times acceptable
- [ ] Database queries optimized

## Documentation

- [ ] Update README with production URL
- [ ] Document deployment process
- [ ] Create runbook for common issues
- [ ] Document backup/restore procedures
- [ ] Note any custom configurations

## Post-Deployment

- [ ] Verify health check endpoint works
- [ ] Monitor logs for first 24 hours
- [ ] Test all features in production
- [ ] Set up error tracking (Sentry, etc.)
- [ ] Create first backup
- [ ] Share access credentials securely

## Cost Management

- [ ] Review OpenAI API usage limits
- [ ] Set up billing alerts
- [ ] Monitor hosting costs
- [ ] Optimize resource usage

## Legal/Compliance

- [ ] Terms of service configured
- [ ] Privacy policy in place
- [ ] Data retention policy set
- [ ] GDPR compliance if applicable

## Emergency Procedures

- [ ] Know how to rollback deployment
- [ ] Have backup contact for critical issues
- [ ] Document recovery procedures
- [ ] Test disaster recovery plan

---

Sign off:
- Deployed by: _______________
- Date: _______________
- Reviewed by: _______________
