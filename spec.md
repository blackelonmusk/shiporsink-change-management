# Ship Or Sink – Your Change Management Assistant

## Overview
A change management application that helps users track and manage organizational change projects through stakeholder engagement monitoring, risk assessment, and AI-powered insights.

## Core Features

### User Dashboard
- Create new change projects
- View list of all user's projects
- Access existing projects for management
- Display project overview cards with key metrics

### Project Management
Each project contains:
- Project details (name, description, status)
- Stakeholder management system where users can:
  - Add stakeholders with basic information
  - Rate stakeholders on engagement/performance using a scoring system
  - Edit and remove stakeholders
- Rating system for overall project assessment
- Analytics dashboard showing:
  - Risk assessment calculations based on stakeholder scores
  - Project trajectory trends over time
  - Engagement level visualizations

### AI Assistant Section
- Automatic generation of empowering statements based on current stakeholder engagement levels
- Custom Q&A interface where users can ask questions about their current project
- AI responses utilize available project data including stakeholder information and ratings
- Context-aware suggestions for improving project outcomes

### Analytics & Visualizations
- Overall project health indicators
- Stakeholder engagement trend charts
- Risk score calculations and displays
- Project trajectory analysis over time
- Visual representations of project status and stakeholder performance

## Data Storage (Backend)
The backend must store:
- User projects with metadata
- Stakeholder information and ratings for each project
- Project ratings and assessment scores
- Historical data for trend analysis
- User-specific project associations

## Backend Operations
- Create, read, update, delete projects
- Manage stakeholder data within projects
- Calculate risk assessments based on ratings
- Retrieve project analytics data
- Store and retrieve historical scoring data for trend analysis
