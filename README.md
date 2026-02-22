# 💪 GymPlan Pro - Online Gym Training & Diet Plan Web Application

A production-ready web application that generates personalized workout and diet plans based on user goals, body metrics, and fitness experience.

## 🚀 Features

### Core Features
- **User Authentication**: Secure JWT-based registration and login system
- **Personalized Fitness Plans**: Dynamic workout plan generation based on goals and experience
- **Custom Diet Plans**: Nutrition plans with macro calculations and meal suggestions
- **Progress Tracking**: Weight history tracking with BMI calculations
- **Admin Dashboard**: Complete user management system
- **Scientific Calculations**: BMR, TDEE, and macro calculations using Mifflin-St Jeor formula

### Technical Features
- **RESTful API**: Clean, scalable API architecture
- **MVC Pattern**: Organized code structure
- **Real-time Charts**: Interactive progress visualization with Chart.js
- **Responsive Design**: Mobile-first dark fitness theme
- **Security**: Password hashing, JWT tokens, rate limiting
- **Database**: MongoDB with Mongoose ODM

## 🛠️ Tech Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - No framework dependencies
- **Chart.js** - Data visualization

### Development Tools
- **Nodemon** - Development server
- **dotenv** - Environment variables

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16.0.0 or higher)
- **npm** (v7.0.0 or higher)
- **MongoDB** (v4.4 or higher) - Local installation or MongoDB Atlas account

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gym-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/gym-training-app

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d

# Admin Configuration
ADMIN_EMAIL=admin@gymapp.com
ADMIN_PASSWORD=admin123456
```

### 4. Database Setup

**Option A: Local MongoDB**
- Install MongoDB locally
- Start MongoDB service
- The application will connect to `mongodb://localhost:27017/gym-training-app`

**Option B: MongoDB Atlas**
- Create a free MongoDB Atlas account
- Create a new cluster
- Get your connection string
- Update `MONGODB_URI` in your `.env` file

### 5. Start the Application

**Development Mode:**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

### 6. Access the Application

Open your browser and navigate to:
- **Application**: `http://localhost:3000`
- **Login**: `http://localhost:3000/login`
- **Register**: `http://localhost:3000/register`
- **Dashboard**: `http://localhost:3000/dashboard`
- **Admin**: `http://localhost:3000/admin`

## 📁 Project Structure

```
gym-app/
├── server.js                 # Main application entry point
├── package.json              # Dependencies and scripts
├── .env                     # Environment variables
├── README.md                # This file
├── config/                  # Configuration files
├── controllers/             # Route controllers
├── models/                  # Database models
├── routes/                  # API routes
├── middleware/              # Custom middleware
├── utils/                   # Utility functions
└── public/                  # Static frontend files
    ├── css/
    │   └── style.css        # Main stylesheet
    ├── js/
    │   ├── main.js          # Main JavaScript
    │   ├── auth.js          # Authentication logic
    │   ├── dashboard.js     # Dashboard functionality
    │   ├── profile.js       # Profile management
    │   └── admin.js         # Admin dashboard
    ├── index.html           # Landing page
    ├── login.html           # Login page
    ├── register.html        # Registration page
    ├── dashboard.html       # User dashboard
    ├── profile.html         # User profile
    └── admin.html          # Admin dashboard
```

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/me` - Update user profile
- `POST /api/auth/change-password` - Change password

### User Management
- `GET /api/users/fitness-calculations` - Get BMR, TDEE, macros
- `POST /api/users/generate-plan` - Generate workout and diet plan
- `GET /api/users/plans` - Get user's plans
- `GET /api/users/plans/:planId` - Get specific plan
- `PUT /api/users/plans/:planId/activate` - Activate plan
- `DELETE /api/users/plans/:planId` - Delete plan
- `POST /api/users/weight-history` - Add weight entry
- `GET /api/users/weight-history` - Get weight history
- `GET /api/users/dashboard` - Get dashboard data

### Admin Routes
- `GET /api/admin/users` - Get all users (admin only)
- `GET /api/admin/users/:userId` - Get specific user (admin only)
- `PUT /api/admin/users/:userId` - Update user (admin only)
- `DELETE /api/admin/users/:userId` - Delete user (admin only)
- `GET /api/admin/stats` - Get admin statistics (admin only)
- `POST /api/admin/create-admin` - Create admin user (admin only)

## 🧮 Fitness Calculations

### BMR Calculation (Mifflin-St Jeor Formula)
- **Male**: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) + 5
- **Female**: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) - 161

### TDEE Calculation
- **Sedentary**: BMR × 1.2
- **Lightly Active**: BMR × 1.375
- **Moderately Active**: BMR × 1.55
- **Very Active**: BMR × 1.725
- **Extremely Active**: BMR × 1.9

### Calorie Adjustment
- **Fat Loss**: TDEE - 500 calories
- **Muscle Gain**: TDEE + 300 calories
- **Recomposition**: TDEE (maintenance)

### Macronutrients
- **Protein**: 2g per kg bodyweight (adjusted for goal)
- **Fats**: 25% of total calories
- **Carbs**: Remaining calories

## 🏋️ Workout Plans

### Plan Types
- **Beginner**: Full Body 3x/week
- **Intermediate**: Push Pull Legs or Upper/Lower Split
- **Advanced**: 5-6 day Bro Split

### Exercise Categories
- Chest, Back, Shoulders, Legs, Arms, Core
- Progressive overload recommendations
- Goal-specific rep ranges and rest periods

## 🥗 Diet Plans

### Meal Structure
- 5-6 meals per day (breakfast, lunch, dinner, snacks)
- Pre and post-workout nutrition
- Hydration recommendations

### Food Database
- Proteins: Chicken, salmon, eggs, Greek yogurt, etc.
- Carbs: Brown rice, sweet potatoes, oats, quinoa, etc.
- Fats: Avocado, nuts, olive oil, etc.
- Vegetables: Broccoli, spinach, mixed vegetables, etc.

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Prevent brute force attacks
- **Input Validation**: Comprehensive input sanitization
- **CORS Configuration**: Secure cross-origin requests
- **Helmet.js**: Security headers

## 🎨 Frontend Features

### Dark Fitness Theme
- Modern dark color scheme
- Gradient accents
- Smooth animations and transitions
- Mobile-responsive design

### Interactive Elements
- Real-time form validation
- Loading states
- Error handling
- Success notifications
- Modal dialogs

### Data Visualization
- Weight progress charts
- Macro distribution charts
- Admin analytics dashboards

## 🚀 Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gym-training-app
JWT_SECRET=your-production-secret-key
JWT_EXPIRE=7d
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=secure-admin-password
```

### Deployment Options

#### 1. Render (Recommended)
- Connect your GitHub repository
- Set environment variables
- Deploy automatically

#### 2. Railway
- Import from GitHub
- Configure MongoDB connection
- Deploy with one click

#### 3. Vercel (Backend) + MongoDB Atlas
- Deploy backend to Vercel
- Use MongoDB Atlas for database
- Configure environment variables

#### 4. Traditional VPS
- Install Node.js and MongoDB
- Clone repository
- Install dependencies
- Use PM2 for process management

### PM2 Setup (for VPS)

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name "gym-app"

# Save PM2 process
pm2 save

# Setup startup script
pm2 startup
```

## 🧪 Testing

The application includes comprehensive error handling and validation. To test:

1. **Registration**: Create a new user account
2. **Login**: Authenticate with credentials
3. **Plan Generation**: Create personalized workout and diet plans
4. **Progress Tracking**: Add weight entries and view charts
5. **Admin Functions**: Access admin dashboard with admin credentials

## 📊 Monitoring and Analytics

### Admin Dashboard Features
- User statistics and growth metrics
- Plan generation analytics
- User management tools
- Data export functionality

### Performance Considerations
- Database indexing for efficient queries
- Pagination for large datasets
- Image optimization for faster loading
- Caching strategies for frequently accessed data

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Troubleshooting

### Common Issues

**MongoDB Connection Error**
- Ensure MongoDB is running
- Check connection string in `.env`
- Verify network connectivity

**JWT Token Issues**
- Clear browser localStorage
- Check JWT_SECRET in `.env`
- Verify token expiration settings

**Port Already in Use**
- Change PORT in `.env`
- Kill existing Node.js processes
- Check for other applications using port 3000

**Dependency Issues**
- Run `npm install` to update dependencies
- Check Node.js version compatibility
- Clear npm cache: `npm cache clean --force`

### Support

For additional support:
1. Check the console for error messages
2. Verify environment variables
3. Ensure MongoDB is accessible
4. Review the API documentation

## 📈 Future Enhancements

- [ ] Mobile app development
- [ ] Social features and community
- [ ] Advanced analytics and AI recommendations
- [ ] Integration with fitness trackers
- [ ] Video exercise demonstrations
- [ ] Nutrition barcode scanning
- [ ] Workout timer and logging
- [ ] Meal planning with recipes
- [ ] Progress photo tracking
- [ ] Subscription and payment integration

---

**Built with ❤️ for the fitness community**
