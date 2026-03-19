import { useState, useEffect } from 'react'
import BizCash from './tools/BizCash'
import SokoConnect from './tools/SokoConnect'
import PesaReady from './tools/PesaReady'
import { Wallet, Users, TrendingUp } from 'lucide-react'
import './App.css'

const TOOLS = [
  { id: 'bizcash', name: 'BizCash', icon: Wallet, color: '#2D6A4F', desc: 'Track money' },
  { id: 'soko', name: 'SokoConnect', icon: Users, color: '#E07A2F', desc: 'Track customers' },
  { id: 'pesa', name: 'PesaReady', icon: TrendingUp, color: '#1B4965', desc: 'Get credit ready' },
]

export default function App() {
  const [active, setActive] = useState('bizcash')
  const [user, setUser] = useState(null)
  const [showOnboard, setShowOnboard] = useState(true)

  useEffect(() => {
    const saved = localStorage.getItem('digithrive_user')
    if (saved) {
      setUser(JSON.parse(saved))
      setShowOnboard(false)
    }
  }, [])

  const handleOnboard = (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const userData = {
      name: fd.get('name'),
      business: fd.get('business'),
      phone: fd.get('phone'),
      location: fd.get('location'),
      businessType: fd.get('businessType'),
      created: new Date().toISOString(),
    }
    localStorage.setItem('digithrive_user', JSON.stringify(userData))
    setUser(userData)
    setShowOnboard(false)
  }

  if (showOnboard) {
    return (
      <div className="onboard">
        <div className="onboard-card">
          <div className="onboard-header">
            <h1>DigiThrive</h1>
            <p>Your business. Your phone. Your growth.</p>
          </div>
          <form onSubmit={handleOnboard}>
            <label>Your name</label>
            <input name="name" required placeholder="e.g. Mary Wanjiku" />
            <label>Business name</label>
            <input name="business" required placeholder="e.g. Mary's Fresh Produce" />
            <label>Phone number</label>
            <input name="phone" type="tel" required placeholder="e.g. 0712345678" />
            <label>Business type</label>
            <select name="businessType" required>
              <option value="">Select your business</option>
              <option value="food_retail">Food retail (kiosk, mama mboga, market trader)</option>
              <option value="food_processing">Home-based food processing (juices, baking, sauces)</option>
              <option value="food_shop">Food shop or stall</option>
              <option value="value_addition">Value-addition (dairy, poultry, packaged foods)</option>
            </select>
            <label>Location</label>
            <select name="location" required>
              <option value="">Select your area</option>
              <optgroup label="Nairobi">
                <option>Kibera</option>
                <option>Mathare</option>
                <option>Kayole</option>
                <option>Umoja</option>
                <option>Gikomba</option>
                <option>Nairobi - Other</option>
              </optgroup>
              <optgroup label="Kiambu">
                <option>Kikuyu</option>
                <option>Githurai</option>
                <option>Ngong</option>
                <option>Kiambu - Other</option>
              </optgroup>
            </select>
            <button type="submit">Start My Journey</button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h2>DigiThrive</h2>
          <span className="user-greeting">Hi, {user?.name?.split(' ')[0]} — {user?.business}</span>
        </div>
      </header>

      <main className="app-main">
        {active === 'bizcash' && <BizCash />}
        {active === 'soko' && <SokoConnect />}
        {active === 'pesa' && <PesaReady />}
      </main>

      <nav className="bottom-nav">
        {TOOLS.map(t => (
          <button
            key={t.id}
            className={`nav-btn ${active === t.id ? 'active' : ''}`}
            onClick={() => setActive(t.id)}
            style={{ '--tool-color': t.color }}
          >
            <t.icon size={22} />
            <span>{t.name}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
