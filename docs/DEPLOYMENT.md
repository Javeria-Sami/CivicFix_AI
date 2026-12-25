# Deployment Checklist

- [ ] Create production PostgreSQL database and enable PostGIS if required.
- [ ] Configure private object storage.
- [ ] Set backend environment variables in hosting provider.
- [ ] Set frontend API base URL.
- [ ] Configure CORS for the deployed frontend origin only.
- [ ] Confirm secrets are not present in frontend bundles or Git history.
- [ ] Run migrations and seed only non-sensitive demo data.
- [ ] Verify authentication and role restrictions.
- [ ] Test upload limits and AI provider failure handling.
- [ ] Test public URL on mobile and desktop.
- [ ] Capture actual screenshots and test results for report.
