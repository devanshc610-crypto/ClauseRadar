import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import {
  HeroSection,
  HowItWorksSection,
  FeaturesSection,
  WhySection,
  FinalCtaSection,
  SignalMarquee,
  ScrollRail,
} from '../components/landing';

export default function LandingPage() {
  const location = useLocation();
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <div className="flex flex-col w-full">
      <ScrollRail />
      <HeroSection />
      <SignalMarquee />

      {/* Subtle hairline divider */}
      <div aria-hidden="true" className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div
          className={`h-px bg-gradient-to-r from-transparent to-transparent ${
            isLight ? 'via-[#6d28d9]/22' : 'via-[#c084fc]/24'
          }`}
        />
      </div>

      <HowItWorksSection />
      <FeaturesSection />

      <div aria-hidden="true" className="mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div
          className={`h-px bg-gradient-to-r from-transparent to-transparent ${
            isLight ? 'via-[#e11d48]/20' : 'via-[#ff2e4c]/24'
          }`}
        />
      </div>

      <WhySection />
      <FinalCtaSection />
    </div>
  );
}
