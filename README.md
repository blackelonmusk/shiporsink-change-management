Ship Or Sink: Change Management Assistant
Show Image
Show Image
Show Image
An AI-powered change management assistant that helps organizations track stakeholder engagement, assess project risk, and get intelligent coaching through organizational change initiatives.
Part of the Ship or Sink challenge: 12 apps in 12 months.

🚀 Features
Stakeholder Management

Add and track stakeholders across your change projects
Rate engagement and performance scores (0-100)
Visual progress bars and trend indicators
Add notes and comments per stakeholder

Risk Analytics Dashboard

Real-time risk assessment based on stakeholder engagement
Project health indicators with color-coded status
Engagement level tracking and visualization
Performance breakdown by individual stakeholder

AI Change Management Assistant

Empowering statements generated based on current project status
Conversational Q&A - ask questions about your project and get contextual advice
Suggested questions for quick insights:

"What's my current risk level?"
"How can I improve stakeholder engagement?"
"Which stakeholders need attention?"


Context-aware recommendations based on your actual project data

Project Management

Create multiple change management projects
Track project status (Active, Completed, On Hold, Cancelled)
Dashboard view of all projects with key metrics
Edit and delete projects as needed


📸 Screenshots
Coming soon

🛠️ Tech Stack
LayerTechnologyFrontendReact 18, TypeScript, Tailwind CSSUI ComponentsRadix UI, Lucide IconsState ManagementTanStack Query (React Query)BackendInternet Computer (Motoko)AuthenticationInternet IdentityStylingTailwind CSS with custom theming

🏗️ Project Structure
shiporsink-change-management/
├── backend/
│   ├── main.mo                 # Main backend canister (Motoko)
│   └── authorization/
│       └── access-control.mo   # User authentication & roles
├── frontend/
│   ├── index.html
│   ├── tailwind.config.js
│   └── src/
│       ├── App.tsx             # Main application component
│       ├── main.tsx            # Entry point
│       ├── index.css           # Global styles
│       ├── components/
│       │   ├── AIAssistantTab.tsx      # AI coaching interface
│       │   ├── AnalyticsTab.tsx        # Risk & engagement analytics
│       │   ├── StakeholdersTab.tsx     # Stakeholder management
│       │   ├── ProjectOverview.tsx     # Project summary view
│       │   ├── Header.tsx              # App header with auth
│       │   ├── Footer.tsx              # App footer
│       │   ├── LoginPrompt.tsx         # Landing/login page
│       │   └── ProfileSetup.tsx        # New user onboarding
│       ├── pages/
│       │   ├── Dashboard.tsx           # Projects dashboard
│       │   └── ProjectDetail.tsx       # Individual project view
│       └── hooks/
│           ├── useQueries.ts           # Data fetching hooks
│           └── useEditor.ts            # Editor utilities
└── spec.md                     # Original specification

🎯 Roadmap
Current (MVP)

 Project CRUD operations
 Stakeholder management with scoring
 Basic risk analytics
 Rule-based AI assistant

Next Phase

 Claude API Integration - Replace rule-based responses with actual AI coaching
 ADKAR Framework - Integrate Prosci's change management model
 Conversation Coach - Specific phrases and questions for stakeholder conversations
 Export Reports - Generate PDF/Word reports for executives

Future

 Historical trend tracking
 Email notifications for risk alerts
 Team collaboration features
 Integration with project management tools


🧠 AI Capabilities (Planned Improvements)
The current AI assistant uses rule-based responses. The next version will integrate Claude API for:

ADKAR-based coaching - "Your stakeholder Sarah is stuck at the Awareness stage. Here are specific questions to move her to Desire..."
Conversation preparation - "You're meeting with a resistant VP tomorrow. Based on their concerns, here's how to frame the conversation..."
Stage-appropriate guidance - "Your project is in the Design phase. Here's what typically goes wrong here and how to prevent it..."
Objection handling - "When they say 'we tried this before and it failed,' respond with..."


👤 About the Creator
Brandon Mann - Change management consultant turned builder.

🎓 PMP, Prosci Certified, SAFe 6 SPC, CSM
💼 Former consultant at OMNI
🚢 Building 12 apps in 12 months with AI

This app combines real-world change management expertise with AI to solve problems I experienced firsthand as a consultant.
Links:

LinkedIn
Ship or Sink
Email


📄 License
MIT License - feel free to use this as inspiration for your own projects.

🙏 Acknowledgments

Built with Caffeine.ai for rapid prototyping
AI coaching powered by Claude (coming soon)
Part of the Ship or Sink challenge


Ship or Sink: Where ideas become reality 🚢
