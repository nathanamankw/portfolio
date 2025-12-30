# Deployment Guide for nathanamankwah.com

## Step 1: Push to GitHub

Your code is committed locally. To push to GitHub, run:

```bash
git push origin main
```

If you're prompted for credentials:
- **Username**: Your GitHub username
- **Password**: Use a Personal Access Token (not your GitHub password)
  - Create one at: https://github.com/settings/tokens
  - Select scopes: `repo` (full control of private repositories)

## Step 2: Deploy to Vercel

### Option A: Using Vercel CLI (Recommended)

1. **Install Vercel CLI** (if not already installed):
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**:
   ```bash
   vercel login
   ```

3. **Deploy your site**:
   ```bash
   vercel
   ```
   - Follow the prompts
   - When asked "Set up and deploy?", choose **Yes**
   - When asked "Which scope?", select your account
   - When asked "Link to existing project?", choose **No** (first time) or **Yes** (if redeploying)
   - When asked "What's your project's name?", enter: `portfolio` or `nathanamankwah`
   - When asked "In which directory is your code located?", press Enter (current directory)

4. **Deploy to production**:
   ```bash
   vercel --prod
   ```

### Option B: Using Vercel Dashboard

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click **"Add New Project"**
3. Import your GitHub repository: `nathanamankw-ai/portfolio`
4. Vercel will auto-detect settings from `vercel.json`
5. Click **"Deploy"**

## Step 3: Configure Custom Domain (nathanamankwah.com)

### In Vercel Dashboard:

1. Go to your project dashboard
2. Click on **"Settings"** → **"Domains"**
3. Click **"Add Domain"**
4. Enter: `nathanamankwah.com`
5. Also add: `www.nathanamankwah.com` (optional, for www version)

### DNS Configuration:

You'll need to update your DNS records at your domain registrar. Vercel will show you the exact values, but typically:

**For root domain (nathanamankwah.com):**
- **Type**: A
- **Name**: @
- **Value**: 76.76.21.21 (Vercel's IP - check Vercel dashboard for current IP)

**OR use CNAME (recommended):**
- **Type**: CNAME
- **Name**: @
- **Value**: cname.vercel-dns.com

**For www subdomain (www.nathanamankwah.com):**
- **Type**: CNAME
- **Name**: www
- **Value**: cname.vercel-dns.com

### DNS Propagation:

- DNS changes can take 24-48 hours to propagate
- You can check status at: https://dnschecker.org
- Vercel will show domain status in the dashboard

## Step 4: SSL Certificate

Vercel automatically provisions SSL certificates via Let's Encrypt once DNS is configured correctly. This usually happens within minutes after DNS propagation.

## Troubleshooting

### If domain doesn't work:
1. Check DNS propagation: https://dnschecker.org
2. Verify DNS records match Vercel's requirements
3. Check Vercel dashboard for domain status/errors
4. Ensure domain is verified in Vercel

### If deployment fails:
1. Check `vercel.json` configuration
2. Ensure all files are committed and pushed
3. Check Vercel build logs for errors

## Quick Commands Reference

```bash
# Push to GitHub
git push origin main

# Deploy to Vercel (preview)
vercel

# Deploy to production
vercel --prod

# Check deployment status
vercel ls
```

## Notes

- Your `vercel.json` is already configured correctly for a static site
- The site will auto-deploy on every push to `main` branch if connected via GitHub
- You can enable this in Vercel project settings → Git → Production Branch


