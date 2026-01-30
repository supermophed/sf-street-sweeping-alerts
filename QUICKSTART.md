# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Configure Twilio (Optional for Development)

For development/testing, the system is already configured to run in **DEV_MODE**, which logs SMS messages instead of sending them. You can skip Twilio setup and go straight to Step 2.

For production use, edit `.env` and add your Twilio credentials:

```bash
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+15551234567
DEV_MODE=false
```

### Step 2: Initialize Database

```bash
npm run init-db
```

### Step 3: Seed Your Street Schedule

```bash
npm run seed
```

When prompted, enter your street name (e.g., "Main Street").

This creates the default schedule:
- **North side**: 2nd & 4th Tuesday, 11am-1pm
- **South side**: 2nd & 4th Friday, 9am-11am

### Step 4: Start the Server

```bash
npm start
```

The server will start on http://localhost:3000

### Step 5: Register Yourself

Open http://localhost:3000 in your browser and register:

- **Phone**: Your phone number (e.g., +1 415-555-1234)
- **Address**: Your full address
- **Street**: The street name you seeded
- **Side**: Which side you park on (NORTH or SOUTH)

### Step 6: Test Notifications

Run the notification job manually:

```bash
node src/jobs/notificationCron.js
```

In DEV_MODE, you'll see the SMS logged to console instead of sent.

## 📱 Using the Web Interface

### Register for Alerts
- Go to http://localhost:3000
- Fill in your details
- Submit

### Manage Your Account
- Go to http://localhost:3000/manage.html
- Enter your phone number
- View upcoming dates, pause/resume, or unsubscribe

## 🧪 Testing APIs

### Register User
```bash
curl -X POST http://localhost:3000/api/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+14155551234",
    "address": "123 Main St, SF",
    "street_name": "Main Street",
    "side": "NORTH"
  }'
```

### Get User Details
```bash
curl http://localhost:3000/api/users/+14155551234
```

### Pause Notifications
```bash
curl -X POST http://localhost:3000/api/users/+14155551234/pause
```

## 📅 Understanding the Schedule

The system automatically calculates dates for:

- **2nd Tuesday of each month** at 11am-1pm (NORTH side)
- **4th Tuesday of each month** at 11am-1pm (NORTH side)
- **2nd Friday of each month** at 9am-11am (SOUTH side)
- **4th Friday of each month** at 9am-11am (SOUTH side)

The cron job runs **daily at 6 PM** and sends SMS to users if tomorrow matches their schedule.

## ✅ Next Steps

1. **Add your real street schedule**: Edit `data/schedules.json` to match your actual street sweeping times
2. **Configure Twilio**: Add real credentials to send actual SMS
3. **Deploy**: Host on Heroku, Railway, or DigitalOcean
4. **Monitor**: Check `logs/combined.log` for activity

## 🆘 Need Help?

See the main [README.md](README.md) for full documentation.
