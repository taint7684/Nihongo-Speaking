import * as React from "react";
import { useState } from "react";
import AppShell from "@/components/layout/AppShell.jsx";
import * as Screens from "@/screens/index.js";
import { WhisperTest } from "@/components/WhisperTest.jsx";

const screenToComponent = {
  today: Screens.TodayScreen,
  reflex: Screens.ReflexScreen,
  speaking: Screens.SpeakingScreen,
  shadowing: Screens.ShadowingScreen,
  conversation: Screens.ConversationScreen ?? Screens.SpeakingScreen,
  reading: Screens.ReadingScreen ?? Screens.SpeakingScreen,
  grammar: Screens.GrammarScreen,
  vocab: Screens.VocabScreen,
  lessons: Screens.LessonsScreen,
  progress: Screens.ProgressScreen,
};

export default function App() {
  const isMicrophoneTest = window.location.pathname === "/mic-test";
  const [activeScreen, setActiveScreen] = useState("today");
  const ScreenComponent = screenToComponent[activeScreen] ?? Screens.TodayScreen;

  if (isMicrophoneTest) return <WhisperTest />;

  return (
    <AppShell activeScreen={activeScreen} onNavigate={setActiveScreen}>
      <ScreenComponent />
    </AppShell>
  );
}
