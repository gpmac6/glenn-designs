import { useEffect } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Work } from './work/Work'
import { BeforeAfter } from './BeforeAfter'
import { Process } from './Process'
import { Why } from './Why'
import { Contact } from './contact/Contact'
import { Footer } from './Footer'

export default function Below() {
  // New pins further down shift positions: recalculate once mounted.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    // honour a deep link like /#contact once this chunk has rendered
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView()
    return () => cancelAnimationFrame(id)
  }, [])
  return (
    <>
      <Work />
      <BeforeAfter />
      <Process />
      <Why />
      <Contact />
      <Footer />
    </>
  )
}
