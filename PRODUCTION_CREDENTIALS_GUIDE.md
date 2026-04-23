# 🔐 Production Credentials Guide for AI Deployment
**Phase 1 AI-First Transformation - Production Setup**

---

## 🎯 **REQUIRED CREDENTIALS & HOW TO GET THEM**

### **1. 🏢 Supabase Database Credentials** (ESSENTIAL)
**What it's for**: Core database, visitor data, AI results storage

**How to get**:
1. **Go to**: [https://supabase.com](https://supabase.com)
2. **Sign up/Login** with your account
3. **Create new project** or use existing WorkCentral project
4. **Get credentials from Project Settings > API**:
   ```bash
   export SUPABASE_URL="https://your-project-ref.supabase.co"
   export SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   export SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ```

**Cost**: FREE tier supports our deployment
**Time to setup**: 5 minutes

---

### **2. 🤖 AWS Credentials for Facial Recognition** (HIGH PRIORITY)
**What it's for**: AI facial recognition processing (>99.5% accuracy)

**How to get**:
1. **Sign up**: [https://aws.amazon.com](https://aws.amazon.com)
2. **Go to IAM Console** → Users → Create User
3. **Attach policy**: `AmazonRekognitionFullAccess`
4. **Generate Access Keys**:
   ```bash
   export AWS_REGION="us-east-1"
   export AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
   export AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
   ```

**Cost**: ~$1-5/month for testing, scales with usage
**Time to setup**: 10 minutes

---

### **3. 🧠 Azure Face API Credentials** (BACKUP OPTION)
**What it's for**: Alternative to AWS for facial recognition

**How to get**:
1. **Sign up**: [https://azure.microsoft.com](https://azure.microsoft.com)
2. **Create resource** → AI + Machine Learning → Face
3. **Get keys from Keys and Endpoint**:
   ```bash
   export AZURE_FACE_ENDPOINT="https://your-resource.cognitiveservices.azure.com/"
   export AZURE_FACE_KEY="your-32-character-key-here"
   export AZURE_REGION="eastus"
   ```

**Cost**: FREE tier available, ~$1-10/month
**Time to setup**: 15 minutes

---

### **4. ☁️ Cloudflare Pages Credentials** (DEPLOYMENT)
**What it's for**: Production hosting and deployment

**How to get**:
1. **Sign up**: [https://pages.cloudflare.com](https://pages.cloudflare.com)
2. **Connect GitHub** repository (workcentral)
3. **Generate API Token**:
   - Go to **My Profile** → **API Tokens** → **Create Token**
   - Use **"Custom token"** template
   - **Permissions**: `Zone:Read`, `Page:Edit`
   ```bash
   export CLOUDFLARE_API_TOKEN="your-api-token-here"
   ```

**Cost**: FREE tier supports our deployment
**Time to setup**: 10 minutes

---

## 🚀 **QUICK START DEPLOYMENT OPTIONS**

### **Option 1: FULL PRODUCTION (Recommended)**
Get all credentials above for complete AI functionality:
- ✅ Real facial recognition
- ✅ Production database  
- ✅ Cloud deployment
- ✅ Full AI capabilities

### **Option 2: MINIMAL PRODUCTION** 
Just get Supabase + Cloudflare:
- ✅ Core platform deployment
- ✅ Mock AI services (for demo)
- ✅ Database and hosting
- ⚠️ Limited AI functionality

### **Option 3: DEVELOPMENT DEPLOYMENT**
No credentials needed:
- ✅ Local development server
- ✅ Mock AI services
- ✅ Local database
- ⚠️ Not production-ready

---

## 📝 **STEP-BY-STEP CREDENTIAL SETUP**

### **PRIORITY 1: Supabase (5 minutes)**
1. Go to [supabase.com](https://supabase.com) → **"Start your project"**
2. **Sign up** with GitHub/Google
3. **"New project"** → Choose organization → Name: "workcentral-ai"
4. **Wait 2 minutes** for project creation
5. **Settings** → **API** → Copy:
   - Project URL
   - `anon` `public` key  
   - `service_role` `secret` key

### **PRIORITY 2: AWS Rekognition (10 minutes)**
1. Go to [aws.amazon.com](https://aws.amazon.com) → **"Create AWS Account"**
2. **Complete verification** (requires phone + credit card)
3. **IAM Console** → **Users** → **"Create user"**
4. **User name**: `workcentral-ai` → **Next**
5. **"Attach policies directly"** → Search: `AmazonRekognitionFullAccess`
6. **Create user** → **Security credentials** → **"Create access key"**
7. **Choose**: "Application running on AWS compute service" → **Create**

### **PRIORITY 3: Cloudflare Pages (10 minutes)**
1. Go to [pages.cloudflare.com](https://pages.cloudflare.com)
2. **"Sign up"** → Connect with GitHub
3. **"Create application"** → **"Pages"** → **"Connect to Git"**
4. **Select repository**: `workcentral` → **"Begin setup"**
5. **Framework**: Vite → **"Save and Deploy"**

---

## 🔧 **SETTING CREDENTIALS**

Once you have the credentials, create a `.env.production` file:

```bash
# Supabase (REQUIRED)
export SUPABASE_URL="https://your-project.supabase.co"
export SUPABASE_ANON_KEY="your-anon-key-here"
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key-here"

# AWS (for AI facial recognition)
export AWS_REGION="us-east-1"
export AWS_ACCESS_KEY_ID="your-aws-access-key-id"
export AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"

# Azure (backup for facial recognition)
export AZURE_FACE_ENDPOINT="https://your-resource.cognitiveservices.azure.com/"
export AZURE_FACE_KEY="your-azure-face-key"

# Cloudflare (for deployment)
export CLOUDFLARE_API_TOKEN="your-cloudflare-api-token"
```

Then run deployment:
```bash
source .env.production
./scripts/deploy-ai-transformation.sh production
```

---

## 💰 **COST BREAKDOWN**

| Service | Free Tier | Monthly Cost | Annual Cost |
|---------|-----------|--------------|-------------|
| **Supabase** | 500MB DB | FREE | $0 |
| **AWS Rekognition** | 5,000 faces/month | $1-5 | $12-60 |
| **Azure Face API** | 30,000 calls/month | FREE-$10 | $0-120 |
| **Cloudflare Pages** | Unlimited | FREE | $0 |
| **TOTAL** | | **$1-15/month** | **$12-180/year** |

**For a Fortune 500 company targeting market domination: This is essentially FREE! 🚀**

---

## ⚡ **IMMEDIATE ACTIONS**

### **If you want to deploy RIGHT NOW:**
1. **Create Supabase account** (5 min) - Get database credentials
2. **Create Cloudflare Pages** (5 min) - Get deployment platform
3. **Run deployment** with mock AI services initially
4. **Add AWS credentials later** for full AI functionality

### **If you want FULL AI POWER:**
1. **Get ALL credentials** (30 minutes total)
2. **Run complete deployment** with all AI systems
3. **Launch to production** with market-dominating capabilities

---

## 🎯 **WHICH OPTION DO YOU PREFER?**

**A) QUICK DEPLOY** - Just Supabase + Cloudflare (10 minutes)
**B) FULL AI DEPLOY** - All credentials for complete AI platform (30 minutes)  
**C) HELP ME SET UP** - I'll guide you through each credential step-by-step

**Choose your path and I'll provide specific instructions! 🚀**