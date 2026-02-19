import './globals.css';
import { AppProvider } from '@/lib/store';
import { ThemeProvider } from '@/lib/ThemeContext';
import { LanguageProvider } from '@/lib/LanguageContext';
import ScheduleManager from '@/components/ScheduleManager';

export const metadata = {
  title: 'InterviewAI - AI-Powered Interview Practice Platform',
  description: 'Master your next interview with AI-powered practice sessions, real-time feedback, and personalized coaching.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning className="no-transition">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('interview-ai-theme') || 'dark';
                  document.documentElement.setAttribute('data-theme', theme);
                  document.documentElement.classList.add('no-transition');
                } catch(e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider>
          <LanguageProvider>
            <AppProvider>
              <ScheduleManager />
              <div className="page-wrapper">{children}</div>
            </AppProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
