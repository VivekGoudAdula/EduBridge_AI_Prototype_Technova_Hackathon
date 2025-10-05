# EduBridge AI

Breaking language barriers in education with real-time translation and simplification for low-bandwidth environments.

## Overview

EduBridge AI is a Progressive Web App (PWA) designed specifically for teachers and students in rural and low-bandwidth settings. It provides real-time lecture translation into 15+ languages, content simplification based on grade levels, and robust offline functionality.

## Features

### Core Capabilities

- **Real-time Translation**: Translate lectures live into Hindi, Tamil, Telugu, and 12+ other languages
- **Smart Simplification**: Automatically adjust content complexity to match student grade levels (6th-12th)
- **Offline-First Architecture**: Works seamlessly with limited or no internet connectivity
- **Progressive Web App**: Install on any device, works like a native app
- **Low-Bandwidth Optimized**: Minimal data usage, small bundle sizes, efficient caching

### Key Components

1. **Live Translation Interface**
   - Real-time audio capture and transcription
   - Streaming translation with minimal latency
   - Text-to-speech output in target language
   - Adjustable simplification levels

2. **Lecture Management**
   - Upload audio/video lectures
   - View transcripts and translations
   - Download content for offline use
   - Organize by subject and date

3. **Simplify Tool**
   - Paste or type complex text
   - Select target grade level (6th, 8th, 10th, 12th)
   - Get simplified explanations with examples
   - Generate practice questions

4. **Offline Mode**
   - Queue actions when offline
   - Auto-sync when connection restored
   - Cached lectures available offline
   - IndexedDB storage management

## Tech Stack

- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Routing**: React Router v6
- **PWA**: Service Workers, Web Manifests
- **Storage**: IndexedDB for offline caching
- **Build Tool**: Vite

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase account (database already configured)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd edubridge-ai
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `.env`

4. Start the development server:
```bash
npm run dev
```

5. Build for production:
```bash
npm run build
```

### First Run

1. Open the app in your browser
2. Sign up with email/password
3. Choose your role (Teacher/Student)
4. Select preferred language
5. Start using the features!

## Project Structure

```
src/
├── components/          # Reusable UI components
│   └── ConnectionStatus.tsx
├── contexts/           # React Context providers
│   ├── AuthContext.tsx
│   └── OfflineContext.tsx
├── lib/               # Utilities and configurations
│   ├── supabase.ts    # Database client
│   ├── indexedDB.ts   # Offline storage
│   ├── languages.ts   # Language configurations
│   └── registerSW.ts  # Service worker registration
├── pages/             # Route components
│   ├── Landing.tsx
│   ├── Dashboard.tsx
│   ├── LiveTranslate.tsx
│   ├── RecordLecture.tsx
│   ├── LectureViewer.tsx
│   ├── SimplifyTool.tsx
│   └── Settings.tsx
└── App.tsx            # Main app component with routing
```

## Database Schema

### Tables

- **profiles**: User information and preferences
- **lectures**: Uploaded lecture content and metadata
- **lecture_translations**: Translation records
- **live_sessions**: Real-time translation session data
- **offline_queue**: Actions queued for sync

All tables have Row Level Security (RLS) enabled with proper policies.

## API Integration

The frontend is designed to integrate with backend APIs (not included in this repo). Expected endpoints:

- `POST /api/auth/login` - User authentication
- `POST /api/lectures/upload` - Upload lecture files
- `POST /api/lectures/live/start` - Start live translation session
- `POST /api/lectures/{id}/translate` - Translate existing lecture
- `POST /api/lectures/{id}/simplify` - Simplify lecture content
- `GET /api/lectures` - List user's lectures
- `POST /api/offline/sync` - Sync offline queue

## Offline Functionality

### Service Worker

The app uses a custom service worker (`public/sw.js`) for:
- Caching static assets
- Runtime caching of dynamic content
- Offline fallback pages
- Background sync preparation

### IndexedDB

Local storage for:
- Lecture transcripts and translations
- Audio blobs
- Offline action queue
- User preferences

### Sync Strategy

1. When offline, user actions are queued in IndexedDB
2. When connection is restored, queue is automatically synced
3. User can manually trigger sync from Settings page

## Performance Optimizations

- Lazy loading of routes and components
- Code splitting for smaller bundles
- Image optimization recommendations
- Minimal external dependencies
- Efficient state management
- Debounced API calls

## Accessibility

- Semantic HTML throughout
- ARIA labels for interactive elements
- Keyboard navigation support
- High contrast color scheme
- Large tap targets (48px minimum)
- Screen reader compatible

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Android)

## Progressive Web App Features

- Installable on all platforms
- Works offline
- Background sync capability
- Push notifications ready (not implemented)
- App-like experience

## Demo Data

Run the demo data script to see example lectures:

```bash
npx tsx scripts/seed-demo-data.ts
```

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run typecheck` - Run TypeScript type checking

### Code Style

- TypeScript for type safety
- Functional components with hooks
- Context API for state management
- Tailwind CSS for styling
- No inline comments (clean code approach)

## Deployment

The app can be deployed to any static hosting service:

- Vercel
- Netlify
- Firebase Hosting
- GitHub Pages
- AWS S3 + CloudFront

### Build Output

After running `npm run build`, the `dist/` folder contains:
- Optimized HTML, CSS, and JavaScript
- Service worker for offline functionality
- Manifest file for PWA installation
- All static assets

## Environment Variables

Required environment variables (already configured):

- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

## Security Considerations

- Row Level Security (RLS) enabled on all tables
- JWT-based authentication
- Secure password requirements
- HTTPS required in production
- XSS protection via React
- CSRF protection

## Future Enhancements

- WebRTC for real-time peer-to-peer translation
- Speech recognition for better accuracy
- Advanced AI models for context-aware translation
- Collaborative lecture features
- Analytics dashboard for teachers
- Mobile apps (React Native)
- Integration with popular LMS platforms

## Contributing

This is a demo/prototype application. For production use:

1. Implement backend API endpoints
2. Add proper error tracking (Sentry)
3. Add analytics (Google Analytics, Mixpanel)
4. Implement comprehensive testing
5. Add CI/CD pipelines
6. Conduct security audits

## License

MIT License - See LICENSE file for details

## Support

For questions or issues:
- Check the documentation
- Review the code comments
- Examine component props and types

## Acknowledgments

Built with modern web technologies for rural education settings. Designed for teachers and students in low-bandwidth environments where access to quality educational resources is limited.

---

**EduBridge AI** - Breaking barriers, building bridges in education.
