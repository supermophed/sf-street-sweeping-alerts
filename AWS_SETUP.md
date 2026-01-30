# AWS SNS Setup Guide

This guide will help you set up AWS SNS for sending SMS notifications once your AWS account is activated.

## Why AWS SNS?

- ✅ **100 FREE SMS per month** (forever)
- ✅ **$0.00645 per SMS** after free tier (cheaper than Twilio)
- ✅ **Reliable** - Amazon's infrastructure
- ✅ **No phone number required** - send directly to any number

## Step 1: Wait for AWS Account Activation

AWS typically takes **up to 24 hours** to activate new accounts. You'll receive an email when ready.

## Step 2: Create IAM User with SNS Access

Once your account is active:

### 2a. Go to IAM Console
1. Log into AWS Console: https://console.aws.amazon.com
2. Search for "IAM" and click on it
3. Click **"Users"** in the left sidebar
4. Click **"Create user"**

### 2b. Create User
1. **User name**: `street-sweeping-alerts`
2. Click **"Next"**

### 2c. Set Permissions
1. Select **"Attach policies directly"**
2. Search for **"SNS"**
3. Check the box for **"AmazonSNSFullAccess"**
4. Click **"Next"**, then **"Create user"**

### 2d. Create Access Keys
1. Click on the user you just created
2. Go to **"Security credentials"** tab
3. Scroll to **"Access keys"**
4. Click **"Create access key"**
5. Select **"Application running outside AWS"**
6. Click **"Next"**, then **"Create access key"**
7. **⚠️ IMPORTANT**: Copy both:
   - **Access key ID** (starts with `AKIA...`)
   - **Secret access key** (only shown once!)

## Step 3: Enable SMS in Your AWS Region

SNS SMS is only available in certain regions. We recommend **us-west-2** (Oregon).

1. Go to SNS Console: https://console.aws.amazon.com/sns
2. In the top-right, select region: **US West (Oregon) us-west-2**
3. Click **"Text messaging (SMS)"** in the left sidebar
4. Click **"Publish text message"** to verify it works

## Step 4: Request Production Access (Optional)

**For Testing**: You can send SMS immediately, but limited to **$1/month** by default.

**For Production** (to remove limits):
1. Go to SNS Console → Text messaging (SMS)
2. Click **"Edit"** next to Spending quota
3. Request increase to **$10-$50/month** (or whatever you need)
4. AWS will review and approve (usually within 24 hours)

## Step 5: Add Credentials to Your App

Edit your `.env` file and add:

```bash
# SMS Provider
SMS_PROVIDER=aws

# AWS SNS Configuration
AWS_REGION=us-west-2
AWS_ACCESS_KEY_ID=AKIA...your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_SNS_SENDER_ID=StreetSweep

# Turn off dev mode to send real SMS
DEV_MODE=false
```

## Step 6: Install AWS SDK

Run this command:

```bash
npm install @aws-sdk/client-sns
```

## Step 7: Test the System

### Start the server:
```bash
npm start
```

### Register yourself:
Go to http://localhost:3000 and register with your phone number.

### Test notification manually:
```bash
node src/jobs/notificationCron.js
```

You should receive a real SMS if tomorrow is a sweeping day!

## Pricing Breakdown

### First 100 SMS/month: **FREE** ✨

### After that:
- US: **$0.00645/SMS** (~154 messages for $1)
- For 100 users × 4 notifications/month = 400 SMS = **$1.94/month**
- For 1000 users × 4 notifications/month = 4000 SMS = **$19.35/month**

### Compared to Twilio:
- Twilio: $0.0079/SMS
- AWS SNS: $0.00645/SMS
- **Savings: ~18% cheaper**

## Troubleshooting

### "Access Denied" Error
- Make sure your IAM user has `AmazonSNSFullAccess` policy
- Check that your Access Key and Secret Key are correct

### SMS Not Sending
- Verify your phone number is in E.164 format (+14155551234)
- Check you haven't hit the $1/month sandbox limit
- Request production access (Step 4)

### Wrong Region
- SMS only works in: us-east-1, us-west-2, eu-west-1, ap-southeast-1, ap-northeast-1
- Use **us-west-2** (recommended)

## Security Best Practices

✅ **DO:**
- Keep your Secret Access Key private
- Rotate keys every 90 days
- Use IAM user (not root account)
- Store credentials in `.env` (never commit to Git)

❌ **DON'T:**
- Share your Secret Access Key
- Commit `.env` to GitHub
- Use root account credentials
- Give more permissions than needed

## Cost Monitoring

Set up billing alerts so you never get surprised:

1. Go to AWS Billing Console
2. Click **"Billing preferences"**
3. Enable **"Receive Billing Alerts"**
4. Set alert at **$5** or **$10**

## Ready to Deploy?

Once AWS is working locally, you can deploy to:
- **Railway**: Connect GitHub, add env vars, deploy
- **Heroku**: Same process
- **AWS EC2**: Keep everything in AWS ecosystem

---

## Quick Reference

**When your AWS account is ready:**
1. Create IAM user with SNS access
2. Get Access Key + Secret Key
3. Add to `.env` file
4. Run `npm install @aws-sdk/client-sns`
5. Set `DEV_MODE=false`
6. Test!

**Need help?** Check the main [README.md](README.md) for full documentation.
