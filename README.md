# SF Street Sweeping Alert System

SMS notification system to alert San Francisco residents the evening before street sweeping on their block, preventing costly parking tickets.

## Features

- 📱 SMS notifications via Twilio
- 📅 Automatic calculation of "2nd Tuesday" and "4th Friday" dates
- 🌐 Simple web interface for registration and management
- ⏰ Scheduled daily checks at 6 PM
- 🔧 JSON-based storage for MVP (easy migration to SQL later)

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and add your Twilio credentials:

```bash
cp .env.example .env
```

Edit `.env` and add:
- Your Twilio Account SID
- Your Twilio Auth Token
- Your Twilio Phone Number

**For development**, keep `DEV_MODE=true` to log SMS instead of sending.

### 3. Initialize Database

```bash
npm run init-db
```

### 4. Seed Street Sweeping Schedule

```bash
npm run seed
```

You'll be prompted to enter your street name. This creates schedules for:
- North side: 2nd & 4th Tuesday, 11am-1pm
- South side: 2nd & 4th Friday, 9am-11am

### 5. Start the Server

```bash
npm start
```

Visit http://localhost:3000 to see the registration form.

## Usage

### Register for Alerts

1. Go to http://localhost:3000
2. Enter your phone number, address, street name, and which side
3. Submit the form
4. You'll receive SMS notifications the evening before street sweeping

### Manage Your Account

1. Go to http://localhost:3000/manage.html
2. Enter your phone number
3. View upcoming dates, pause/resume notifications, or unsubscribe

### API Endpoints

- `POST /api/users/register` - Register new user
- `GET /api/users/:phone_number` - Get user details & upcoming dates
- `PUT /api/users/:phone_number` - Update user info
- `POST /api/users/:phone_number/pause` - Pause notifications
- `POST /api/users/:phone_number/resume` - Resume notifications
- `DELETE /api/users/:phone_number` - Unsubscribe
- `GET /api/health` - Health check

### Manual Testing

#### Test the notification system manually:

```bash
node src/jobs/notificationCron.js
```

This will check for tomorrow's sweeping and send notifications.

#### Test date calculations:

```bash
node -e "const dc = require('./src/services/dateCalculator'); console.log(dc.getNthWeekdayOfMonth(2026, 1, 2, 2));"
```

## Project Structure

```
├── src/
│   ├── app.js                    # Express app
│   ├── server.js                 # Server entry point
│   ├── config/
│   │   ├── database.js           # JSON database
│   │   └── twilio.js             # Twilio config
│   ├── db/
│   │   ├── init.js               # DB initialization
│   │   └── seed.js               # Seed data script
│   ├── models/
│   │   ├── User.js
│   │   ├── Schedule.js
│   │   └── NotificationLog.js
│   ├── services/
│   │   ├── dateCalculator.js     # Core date logic
│   │   ├── smsService.js         # Twilio wrapper
│   │   └── notificationService.js # Notification orchestration
│   ├── jobs/
│   │   └── notificationCron.js   # Scheduled job (6 PM daily)
│   ├── routes/
│   │   ├── users.js
│   │   └── health.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── validator.js
│   └── utils/
│       ├── logger.js
│       └── phoneFormatter.js
├── public/
│   ├── index.html                # Registration form
│   ├── manage.html               # Account management
│   ├── css/styles.css
│   └── js/app.js
└── data/                         # JSON database files
```

## How It Works

### Date Calculation

The system calculates "Nth weekday of month" using this algorithm:

1. Start at the first day of the month
2. Count occurrences of the target weekday (e.g., Tuesday)
3. Return the date when the count matches (e.g., 2nd or 4th occurrence)

### Notification Flow

1. **Daily Cron (6 PM)**: Checks if tomorrow matches any schedule
2. **Match Schedules**: Compares tomorrow's date to all street sweeping patterns
3. **Find Users**: Gets users on affected street & side who haven't been notified
4. **Send SMS**: Sends notification via Twilio
5. **Log Result**: Records success/failure in notification log

### Message Format

```
Street Sweeping Alert! 🧹

Tomorrow, Tuesday, Feb 13 from 11am-1pm
Street: Main Street (North side)

Please move your vehicle to avoid a ticket.

Reply STOP to unsubscribe
```

## Development Mode

Set `DEV_MODE=true` in `.env` to:
- Log SMS messages instead of sending them
- Avoid Twilio charges during development
- Test the entire flow without real SMS

## Testing

### Manual Tests

1. **Register a user**:
   ```bash
   curl -X POST http://localhost:3000/api/users/register \
     -H "Content-Type: application/json" \
     -d '{
       "phone_number": "+14155551234",
       "address": "123 Main St",
       "street_name": "Main Street",
       "side": "NORTH"
     }'
   ```

2. **Get user details**:
   ```bash
   curl http://localhost:3000/api/users/+14155551234
   ```

3. **Test notification job**:
   ```bash
   node src/jobs/notificationCron.js
   ```

### Verification Checklist

- [ ] Database initialized with empty JSON files
- [ ] Seed data created for your street
- [ ] Server starts without errors
- [ ] Registration form loads
- [ ] Can register a new user
- [ ] User data saved to `data/users.json`
- [ ] Notification job can run manually
- [ ] Upcoming dates calculated correctly
- [ ] SMS logged in dev mode (or sent in production)

## Troubleshooting

**Problem**: "Phone number already registered"
- **Solution**: Use a different phone number or delete the existing user

**Problem**: No notifications being sent
- **Solution**: Check that tomorrow's date matches a schedule. Verify with:
  ```bash
  node -e "const dc = require('./src/services/dateCalculator'); const tomorrow = dc.getTomorrowDate(); console.log('Tomorrow:', dc.formatDate(tomorrow), tomorrow.getDay());"
  ```

**Problem**: Twilio errors
- **Solution**: Verify credentials in `.env` and check Twilio account balance

## Next Steps / Future Enhancements

- [ ] Migrate to PostgreSQL for production
- [ ] Add car location tracking
- [ ] Context-aware notifications (only if parked on affected side)
- [ ] Support multiple addresses per user
- [ ] Integrate with SF OpenData API for real schedules
- [ ] Add email notification option
- [ ] Build admin dashboard
- [ ] Deploy to production (Heroku/Railway/DigitalOcean)

## License

ISC

## Author

Vina
