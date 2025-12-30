# Quick Deploy to nathanamankwah.com

## ✅ Step 1: Code is Already on GitHub!
Your code has been pushed to: `https://github.com/nathanamankw-ai/portfolio`

## 🚀 Step 2: Deploy to Vercel (5 minutes)

### Option A: Deploy via Vercel Website (Easiest)

1. **Go to Vercel**: https://vercel.com
2. **Sign up/Login** with your GitHub account
3. **Click "Add New Project"**
4. **Import Git Repository**:
   - Select "Import Git Repository"
   - Find and select: `nathanamankw-ai/portfolio`
   - Click "Import"
5. **Configure Project** (Vercel auto-detects from `vercel.json`):
   - Framework Preset: **Other**
   - Root Directory: `./` (default)
   - Build Command: (leave empty)
   - Output Directory: `.` (current directory)
   - Install Command: (leave empty)
6. **Click "Deploy"**
7. **Wait 1-2 minutes** for deployment to complete

### Option B: Use Vercel CLI (if you install Node.js later)

```bash
npm install -g vercel
vercel login
vercel --prod
```

## 🌐 Step 3: Add Custom Domain

1. **In Vercel Dashboard**:
   - Go to your project
   - Click **"Settings"** tab
   - Click **"Domains"** in the left sidebar
   - Click **"Add Domain"**

2. **Add Your Domain**:
   - Enter: `nathanamankwah.com`
   - Click **"Add"**
   - Vercel will show you DNS configuration

3. **Configure DNS at Your Domain Registrar**:

   You'll see instructions in Vercel, but typically:

   **For Root Domain (nathanamankwah.com):**
   - **Type**: A Record
   - **Name**: @ (or leave blank)
   - **Value**: `76.76.21.21` (Vercel will show the exact IP)
   
   **OR use CNAME (easier):**
   - **Type**: CNAME
   - **Name**: @
   - **Value**: `cname.vercel-dns.com`

   **For www (www.nathanamankwah.com):**
   - **Type**: CNAME
   - **Name**: www
   - **Value**: `cname.vercel-dns.com`

4. **Wait for DNS Propagation**:
   - Can take 5 minutes to 48 hours
   - Check status: https://dnschecker.org
   - Vercel dashboard will show when domain is ready

5. **SSL Certificate**:
   - Vercel automatically provides SSL (HTTPS)
   - Usually ready within minutes after DNS is configured

## 📋 Quick Checklist

- [x] Code pushed to GitHub
- [ ] Deployed to Vercel
- [ ] Domain added in Vercel
- [ ] DNS records updated at registrar
- [ ] Domain verified in Vercel
- [ ] SSL certificate active

## 🔗 Useful Links

- **Vercel Dashboard**: https://vercel.com/dashboard
- **Your GitHub Repo**: https://github.com/nathanamankw-ai/portfolio
- **DNS Checker**: https://dnschecker.org
- **Vercel Docs**: https://vercel.com/docs

## ❓ Troubleshooting

**If deployment fails:**
- Check Vercel build logs
- Ensure `vercel.json` is correct (it is!)
- Make sure all files are in the repo

**If domain doesn't work:**
- Verify DNS records match Vercel's requirements
- Wait for DNS propagation (check with dnschecker.org)
- Check Vercel dashboard for domain status/errors

**Need help?**
- Vercel Support: https://vercel.com/support
- Check deployment logs in Vercel dashboard


