# CALORIE CALCY 🏋️‍♂️🥗🤖
### AI-Powered Fitness, Nutrition & Health Management Platform
> *"Your Fitness. Your Goals. Your Journey."*

---

## 1. Project Overview & Architecture

**CALORIE CALCY** is an enterprise-grade, production-style fitness SaaS application built with a modern full-stack architecture:
- **Backend**: Java 21, Spring Boot 3.4.1, Spring Security (JWT authentication), Spring Data JPA, Hibernate, Bean Validation
- **Frontend**: React 19, Vite, Tailwind CSS, React Router v7, Axios, Recharts, Lucide React
- **Database**: MySQL 8.0 with automatic MySQL-compatible local persistent storage fallback
- **AI Coach**: Google Gemini 2.0 Flash integration with Google Search grounding and contextual user data injection

### High-Level Architecture
```
                  ┌────────────────────────────────────────┐
                  │          React 19 + Vite (UI)          │
                  │   Tailwind CSS • Recharts • Lucide     │
                  └───────────────────┬────────────────────┘
                                      │ Axios HTTP (JWT)
                                      ▼
                  ┌────────────────────────────────────────┐
                  │       Spring Boot 3.4.1 Backend        │
                  ├────────────────────────────────────────┤
                  │ • Security: JwtAuthenticationFilter    │
                  │ • Controllers: REST API endpoints      │
                  │ • Service Layer: Business logic        │
                  │ • Repositories: Spring Data JPA        │
                  │ • Calculators: Mifflin-St Jeor, METs   │
                  └───────────────┬──────────────┬─────────┘
                                  │              │
                   JPA / Hibernate│              │ REST API
                                  ▼              ▼
                    ┌──────────────────┐   ┌───────────────────────┐
                    │ MySQL Database / │   │   Google Gemini API   │
                    │   Local Engine   │   │  (AI Coach + Search)  │
                    └──────────────────┘   └───────────────────────┘
```

---

## 2. Core Features & Scientific Calculations

### A. Metabolic & Fitness Calculators
1. **BMI (Body Mass Index)**:
   $$\text{BMI} = \frac{\text{Weight (kg)}}{(\text{Height (m)})^2}$$
2. **BMR (Mifflin-St Jeor Equation)**:
   - **Men**: $\text{BMR} = 10 \times \text{Weight (kg)} + 6.25 \times \text{Height (cm)} - 5 \times \text{Age} + 5$
   - **Women**: $\text{BMR} = 10 \times \text{Weight (kg)} + 6.25 \times \text{Height (cm)} - 5 \times \text{Age} - 161$
3. **TDEE (Total Daily Energy Expenditure)**:
   $$\text{TDEE} = \text{BMR} \times \text{Activity Multiplier}$$
   *(Sedentary: 1.2, Lightly Active: 1.375, Moderately Active: 1.55, Very Active: 1.725, Extra Active: 1.9)*
4. **Daily Calorie Target**:
   - Fat Loss: $\text{TDEE} - 500\text{ kcal}$ (~0.5 kg/week safe fat loss)
   - Muscle Building: $\text{TDEE} + 350\text{ kcal}$ (lean surplus)
   - Maintenance: Equal to $\text{TDEE}$
5. **Macro Targets**:
   - **Protein**: 2.0 - 2.2 g per kg of bodyweight
   - **Fats**: 25% of total calories (9 kcal/g)
   - **Carbohydrates**: Remaining calorie budget (4 kcal/g)
6. **MET-Based Energy Expenditure**:
   $$\text{Calories Burned} = \text{Duration (hours)} \times \text{MET} \times \text{Weight (kg)}$$

### B. Intelligent Calorie Overload Monitoring
When a user exceeds their daily estimated calorie budget:
- Immediately displays a non-punitive, informative notification
- Calculates exact surplus: $\text{Excess} = \text{Consumed} - \text{Target}$
- Generates 5 realistic, gentle physical activities (walking, cycling, yoga, swimming) with suggested durations and MET-estimated energy burn
- Allows 1-click logging to rebalance the day without starvation or extreme exercise

### C. Strict vs. Flexible Diet Planning
- **Strict Diet Mode**: Structured daily meal schedule with specific gram weights, fixed timings, and preparation instructions.
- **Flexible Diet Mode**: Lifestyle-friendly meal plans with Indian substitutions (Roti, Dal, Paneer, Chicken, Idli, Dosa, Curd, Khichdi) and easy recipe swaps.
- Instant 1-click button: **"Log to Food Tracker"** directly from any diet plan meal.

### D. Workout Planner & Exercise Directory
- Pre-seeded exercise library across all muscle groups (Chest, Back, Shoulders, Arms, Legs, Core)
- Quick automated split generator: **Push Day, Pull Day, Leg Day, Full Body**
- Custom workout creation with sets, reps, weight (kg), and rest duration in seconds
- Active completion tracking and weekly scheduling

### E. Health Trackers & Gamification
- **Hydration Tracker**: Target in ml based on $35\text{ ml/kg}$ bodyweight, quick-add presets (+150ml, +250ml, +500ml, +750ml, +1000ml)
- **Sleep & Recovery**: Bedtime, wake time, duration calculation, and 1-10 quality scoring
- **Step Tracker**: Step count with estimated distance and calories burned
- **Achievements System**: Automatic unlocks for *Iron Starter, Momentum Builder, Nutrition Conscious, Hydration Hero, Stride Master, Consistency Champ*

### F. CALCY AI Fitness Coach
- Integrated with Google Gemini 2.0 Flash
- Injects user context securely (weight, height, goal, recorded meals, completed workouts)
- External search grounding with clickable citation source links
- Strict medical boundary disclaimer

---

## 3. Database Schema (20+ Entities)

Every user-specific record is strictly tied to the authenticated `User` entity via `@ManyToOne` or `@OneToOne` JPA relationships:
1. `users`: Authentication credentials (BCrypt hashed), verification, reset tokens
2. `user_profiles`: Body measurements, goal, activity level, calculated targets
3. `food_entries`: Food name, quantity, unit, calories, protein, carbs, fat, fiber, category, timestamp
4. `diet_plans`: Plan title, strict/flexible type, duration, daily targets, active status
5. `diet_plan_meals`: Meals contained in diet plans with alternative food swaps
6. `workouts`: Scheduled routines, completion status, duration, notes
7. `workout_exercises`: Exercises in a workout with sets, reps, weight, and rest seconds
8. `exercises`: Exercise directory by muscle group with biomechanical instructions
9. `workout_logs`: Historical logs of executed workout sessions
10. `activity_logs`: Physical activities with MET calculations (walking, running, cycling, etc.)
11. `weight_history`: Daily and historical weigh-ins with body fat %
12. `body_measurements`: Tape measurements (chest, waist, hips, biceps, thighs, neck)
13. `water_logs`: Timestamped hydration records in ml
14. `sleep_logs`: Sleep sessions with duration and quality ratings
15. `step_logs`: Step counts and estimated distance
16. `ai_conversations`: Saved chat sessions per user
17. `ai_messages`: User and assistant messages with grounding sources JSON
18. `achievements`: Master achievements list
19. `user_achievements`: Earned achievements per user with unlock timestamps
20. `notification_preferences`: Toggleable reminder schedules (meals, workouts, water, sleep)

---

## 4. REST API Catalog

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Create account & generate initial JWT
- `POST /api/auth/login` - Authenticate with email/password & return JWT
- `GET /api/auth/me` - Get authenticated user profile info
- `POST /api/auth/forgot-password` - Generate reset token
- `POST /api/auth/reset-password` - Set new password using token

### Profile & Onboarding (`/api/profile`)
- `GET /api/profile` - Retrieve user profile with derived metrics (BMI, BMR, TDEE, macros)
- `PUT /api/profile` - Update profile & recalculate targets
- `POST /api/profile/onboard` - Complete 4-step onboarding wizard

### Fitness & Dashboard (`/api/fitness`)
- `GET /api/fitness/dashboard?date=YYYY-MM-DD` - Aggregated daily energy balance, macros, meals, workouts
- `GET /api/fitness/calculations` - Compute standalone BMI, BMR, TDEE, and macro ratios

### Food & Nutrition (`/api`)
- `GET /api/food-entries?date=YYYY-MM-DD` - Get logged foods for date
- `POST /api/food-entries` - Add food entry
- `PUT /api/food-entries/{id}` - Update food entry
- `DELETE /api/food-entries/{id}` - Delete food entry
- `POST /api/food-entries/{id}/favorite` - Toggle favorite
- `GET /api/food-entries/favorites` - Get favorite meals
- `GET /api/foods/search?q={query}` - Autocomplete food items & Indian dishes

### Diet Planning (`/api/diet-plans`)
- `POST /api/diet-plans/generate?type=STRICT&days=7` - Generate tailored diet plan
- `GET /api/diet-plans/active` - Get currently active nutrition plan
- `GET /api/diet-plans` - List all historical plans
- `GET /api/diet-plans/{id}` - Get plan details
- `DELETE /api/diet-plans/{id}` - Remove plan
- `POST /api/diet-plans/meals/{mealId}/track` - One-click log meal to Food Tracker

### Workouts & Exercises (`/api`)
- `GET /api/exercises?muscleGroup={group}` - Directory of exercises
- `GET /api/workouts?startDate={s}&endDate={e}` - Scheduled workouts
- `POST /api/workouts` - Schedule custom workout
- `GET /api/workouts/{id}` - Workout details
- `POST /api/workouts/{id}/complete` - Mark workout completed
- `DELETE /api/workouts/{id}` - Remove workout
- `POST /api/workouts/generate?splitType=PUSH` - Automated Push/Pull/Leg routine

### Physical Activities (`/api/activities`)
- `GET /api/activities?date=YYYY-MM-DD` - Activities logged today
- `POST /api/activities` - Log activity with MET energy calculation
- `DELETE /api/activities/{id}` - Delete activity
- `GET /api/activities/suggestions?excessCalories={n}` - Non-punitive activity ideas

### Health Trackers (`/api`)
- `POST /api/water`, `GET /api/water`, `GET /api/water/summary` - Hydration tracking
- `POST /api/sleep`, `GET /api/sleep`, `GET /api/sleep/today` - Sleep tracking
- `POST /api/steps`, `GET /api/steps`, `GET /api/steps/today` - Step tracking

### Progress & Analytics (`/api/progress`)
- `POST /api/progress/weight`, `GET /api/progress/weight` - Weight history
- `POST /api/progress/measurements`, `GET /api/progress/measurements` - Tape circumference
- `GET /api/progress/analytics?days={7|30|90}` - Time-series trend analytics for Recharts
- `POST /api/progress/photos` - Upload private progress/before/after photo (multipart)
- `GET /api/progress/photos` - List authenticated user's progress photos
- `GET /api/progress/photos/{id}/file` - Stream private progress image with JWT auth
- `DELETE /api/progress/photos/{id}` - Securely remove progress photo and disk file

### AI Fitness Coach (`/api/ai`)
- `POST /api/ai/chat` - Message CALCY AI with user context injection & search grounding
- `GET /api/ai/conversations` - List conversations
- `GET /api/ai/conversations/{id}/messages` - Chat transcript
- `DELETE /api/ai/conversations/{id}` - Clear conversation

### Achievements & Settings (`/api`)
- `GET /api/achievements` - Unlocked & locked milestones
- `GET /api/settings/notifications`, `PUT /api/settings/notifications` - Reminder preferences
- `POST /api/settings/change-password` - Secure password update
- `GET /api/settings/export-data` - GDPR portable data export
- `DELETE /api/settings/account` - Permanent account erasure

---

## 5. How to Run & Test the Application

### Prerequisites
- **Java 21** (`java --version`)
- **Node.js 18+** (`node --version`)
- Optional: **MySQL 8.0** (The app runs out-of-the-box with local persistence fallback if MySQL is not configured)

### Step 1: Run Backend (Spring Boot)
```bash
cd backend
# Windows:
mvnw.cmd spring-boot:run

# Linux / Mac:
./mvnw spring-boot:run
```
Backend will start on `http://localhost:8085`.
- H2 Console (if needed): `http://localhost:8085/h2-console` (JDBC URL: `jdbc:h2:file:./data/calorie_calcy`, User: `sa`, Password: empty)
- To connect to MySQL: set environment variables `SPRING_PROFILES_ACTIVE=mysql`, `DB_USERNAME=root`, `DB_PASSWORD=yourpassword`.

### Step 2: Run Frontend (React + Vite)
```bash
cd frontend
npm run dev
```
Frontend will start on `http://localhost:5173`. Open in your browser!

### Quick Demo Credentials (Pre-Seeded)
- **Email**: `athlete@caloriecalcy.com`
- **Password**: `Password123!`
*(Or click "Use Demo Credentials" directly on the login page to prefill!)*

### Step 3: Run Backend Tests
```bash
cd backend
mvnw.cmd test
```
All 22 unit tests for authentication, password hashing, progress photos, food tracking, diet plan generation, push splits, and metabolic calculations run and pass cleanly.

---

## 6. Interview Talking Points (Java Full-Stack Architect)

1. **User Data Isolation & Security Context**:
   - Every API extracts user identity from `SecurityContextHolder.getContext().getAuthentication().getName()`.
   - Never trusts client-supplied IDs to query or modify data.
   - JWT tokens are signed with HMAC-SHA256 (`io.jsonwebtoken 0.12.6`).
2. **Layered Separation of Concerns**:
   - Entities (`@Entity`) are strictly decoupled from API payloads via DTOs (`RegisterRequest`, `DashboardSummaryDTO`, etc.).
   - Service interfaces define contracts (`AuthService`, `FoodService`, `DietPlanService`), allowing flexible mock testing and implementation swaps.
3. **Resilience & Zero-Configuration Local Fallback**:
   - Dual-profile setup: `local` profile uses file-backed persistent engine with MySQL dialect compatibility; `mysql` profile connects directly to MySQL 8.0.
   - AI coach includes intelligent rule-based knowledge generation if external Gemini API key is not configured, ensuring zero downtime.
4. **Performance & UX**:
   - React 19 + Tailwind CSS design system with mobile drawer, collapsible sidebar, and subtle fitness watermarks (10-15% opacity).
   - Recharts visual representations for weekly trends, macro distributions, and weight trajectory.
