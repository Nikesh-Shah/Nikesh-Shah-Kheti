import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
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
import BuyerHome from './BuyerHome'

const Home = () => {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    // Redirect authenticated users to their respective dashboards
    if (isAuthenticated && user) {
      if (user.role === 'FARMER') {
        navigate('/farmer/dashboard', { replace: true })
      } else if (user.role === 'VENDOR') {
        navigate('/vendor/dashboard', { replace: true })
      } else if (user.role === 'ADMIN') {
        navigate('/admin/dashboard', { replace: true })
      }
      // Buyers are allowed to stay on Home page
    }
  }, [isAuthenticated, user, navigate])

  if (isAuthenticated && user?.role === 'BUYER') {
    return <BuyerHome />
  }

  // Show home page only for non-authenticated users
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
