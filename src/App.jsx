import Nav from './components/Nav.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Services from './components/Services.jsx'
import Portfolio from './components/Portfolio.jsx'
import MetaAds from './components/MetaAds.jsx'
import Reel from './components/Reel.jsx'
import SocialFeed from './components/SocialFeed.jsx'
import About from './components/About.jsx'
import Process from './components/Process.jsx'
import Stats from './components/Stats.jsx'
import Testimonials from './components/Testimonials.jsx'
import Closing from './components/Closing.jsx'
import Footer from './components/Footer.jsx'

export default function App() {
  return (
    <div className="page">
      <Nav />
      <main>
        <Hero />
        <SocialFeed />
        <Marquee />
        <Services />
        <Portfolio />
        <MetaAds />
        <Reel />
        <About />
        <Process />
        <Stats />
        <Testimonials />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
