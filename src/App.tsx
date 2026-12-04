import {useState} from 'react';
import {ThemeProvider} from './context/ThemeContext';
import {Navbar} from './components/Navbar';
import {Hero} from './components/Hero';
import {AboutMe} from './components/AboutMe';
import {Experience} from './components/Experience';
import {Projects} from './components/Projects';
import {Skills} from './components/Skills';
import {Contact} from './components/Contact';
import {Footer} from './components/Footer';
import {SeamlessFlowCanvas} from './components/SeamlessFlowCanvas';

const RESUME_PDF_URL = '/assets/aistudio/Sravya_UIUX_d48469a3.pdf';

export default function App() {
  const [heroNotice, setHeroNotice] = useState<string | null>(null);

  const handleResumeMissing = () => {
    setHeroNotice(
      'Your final Resume PDF link will be connected once you share your Resume URL.',
    );
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleNavigateProjects = () => {
    const el = document.querySelector('#projects');
    if (el) {
      el.scrollIntoView({behavior: 'smooth'});
    }
  };

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-300">
        <Navbar />
        <main>
          <Hero
            notice={heroNotice}
            onActionNotice={setHeroNotice}
            resumeUrl={RESUME_PDF_URL}
            behanceUrl="https://www.behance.net/sravyamamidi"
          />
          <AboutMe
            resumeUrl={RESUME_PDF_URL}
            onResumeMissing={handleResumeMissing}
            onNavigateProjects={handleNavigateProjects}
          />
          <SeamlessFlowCanvas>
            <Experience />
            <Projects />
            <Skills />
            <Contact />
          </SeamlessFlowCanvas>
        </main>
        <Footer />
      </div>
    </ThemeProvider>
  );
}
