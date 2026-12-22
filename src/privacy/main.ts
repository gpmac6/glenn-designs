import '@fontsource-variable/unbounded'
import '@fontsource-variable/hanken-grotesk'
import './privacy.css'

const y = document.getElementById('y')
if (y) y.textContent = String(new Date().getFullYear())
