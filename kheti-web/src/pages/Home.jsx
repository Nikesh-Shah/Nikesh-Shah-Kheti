import React from 'react'
import Hero from '../components/Hero'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Body from '@/components/Body'
import HowItWorks from '@/components/HowItWorks'
import CTASection from '@/components/CTASection'
import SocialProofSection from '@/components/SocialProoofSection'
import AIExplanationSection from '@/components/AIExplanationSection'
import BenefitsSection from '@/components/BenefitsSection'
import WeatherSection from '@/components/WeatherSection'

const Home = () => {
  return (
    <div>
      <Header />
      <Hero />
      <WeatherSection />
      <HowItWorks />
      <CTASection />
      <AIExplanationSection />
      <BenefitsSection />
      <SocialProofSection />
      <Body />
      <Footer />
    </div>
  )
}
    
export default Home