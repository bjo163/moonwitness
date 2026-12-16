"use client"

import React from "react"

import { HomeHeroSection } from "./01-home-hero-section"
import { HomeObservatorySection } from "./02-home-observatory-section"
import { HomeKnowledgeSection } from "./03-home-knowledge-section"
import { HomeHistorySection } from "./04-home-history-section"
import { HomeAstronomySection } from "./05-home-astronomy-section"
import { HomeDivineAstronomySection } from "./05-home-divine-astronomy-section"
import { HomeAnalyticsSection } from "./06-home-analytics-section"
import { HomeMissionSection } from "./07-home-mission-section"
import { HomeFooterSection } from "./08-home-footer-section"
import { HomeCabSection } from "./08b-home-cab-section"
import { HomeAEQ4Section } from "./09-home-aeq4-section"
import { HomeTaskCenterSection } from "./10-home-task-center-section"

export function HomeView() {
  return (
    <div className="bg-background flex min-h-screen flex-col overflow-x-hidden font-sans text-foreground selection:bg-primary selection:text-foreground">
      {/* 1. HERO SECTION */}
      <HomeHeroSection />

      {/* 2. OBSERVATORY SECTION */}
      <HomeObservatorySection />

      {/* 3. KNOWLEDGE SECTION */}
      <HomeKnowledgeSection />

      {/* 4. HISTORY SECTION */}
      <HomeHistorySection />

      {/* 5. ASTRONOMY SECTION */}
      <HomeAstronomySection />

      {/* 7. DIVINE ASTRONOMY SECTION */}
      <HomeDivineAstronomySection />

      {/* 6. ANALYTICS SECTION */}
      <HomeAnalyticsSection />

      {/* 7. MISSION SECTION */}
      <HomeMissionSection />

      {/* 8B. CAB GOVERNANCE SECTION */}
      <HomeCabSection />

      {/* 9. AEQ4 TEMPORAL STATION */}
      <HomeAEQ4Section />

      {/* 10. TASK CENTER SECTION */}
      <HomeTaskCenterSection />

      {/* 8. FOOTER SECTION */}
      <HomeFooterSection />
    </div>
  )
}
