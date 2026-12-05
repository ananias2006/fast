import { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesSection } from './components/ServicesSection';
import { AboutCoverageSection } from './components/AboutCoverageSection';
import { ContactSection } from './components/ContactSection';
import { AiAssistantWidget } from './components/AiAssistantWidget';

export default function App() {
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [pendingContextNote, setPendingContextNote] = useState<string | null>(null);
  const [pendingAutoPrompt, setPendingAutoPrompt] = useState<string | null>(null);

  const handleOpenAssistant = () => {
    setAssistantOpen(true);
  };

  const handleSelectServiceContext = (contextNote: string, openingMessage?: string) => {
    setPendingContextNote(contextNote);
    if (openingMessage) {
      setPendingAutoPrompt(openingMessage);
    }
    setAssistantOpen(true);
  };

  const handleSelectRegion = (region: string) => {
    setPendingContextNote(`Região selecionada pelo cliente na página: ${region}.`);
    setPendingAutoPrompt(`Estou na região ${region} e preciso de atendimento.`);
    setAssistantOpen(true);
  };

  const handleConsumePendingPrompt = () => {
    setPendingAutoPrompt(null);
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar onOpenAssistant={handleOpenAssistant} />

      <main>
        <HeroSection onOpenAssistant={handleOpenAssistant} />
        <ServicesSection onSelectServiceContext={handleSelectServiceContext} />
        <AboutCoverageSection onSelectRegion={handleSelectRegion} />
        <ContactSection onOpenAssistant={handleOpenAssistant} />
      </main>

      <AiAssistantWidget
        isOpen={assistantOpen}
        onOpen={handleOpenAssistant}
        onMinimize={() => setAssistantOpen(false)}
        pendingContextNote={pendingContextNote}
        pendingAutoPrompt={pendingAutoPrompt}
        onConsumePendingPrompt={handleConsumePendingPrompt}
      />
    </div>
  );
}
