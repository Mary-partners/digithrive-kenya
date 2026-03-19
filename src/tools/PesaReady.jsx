import { useState, useMemo } from 'react'
import { Check, ExternalLink, BookOpen, Shield, Building2, ChevronRight } from 'lucide-react'
import { useStorage, formatKES } from './useStorage'

const CHECKLIST = [
  { id: 'mpesa_till', title: 'Set up M-PESA Till Number or Buy Goods', desc: 'Separate business and personal payments', category: 'payments' },
  { id: 'records_week', title: 'Record income and expenses for 1 week', desc: 'Use BizCash to track every transaction', category: 'records' },
  { id: 'records_month', title: 'Record income and expenses for 1 month', desc: 'Build a consistent financial history', category: 'records' },
  { id: 'profit_know', title: 'Know your profit margin', desc: 'Can you say how much profit you made last week?', category: 'records' },
  { id: 'customers_5', title: 'Add at least 5 customers to SokoConnect', desc: 'Build a buyer list you can contact again', category: 'customers' },
  { id: 'customers_repeat', title: 'Have 3+ repeat customers', desc: 'Buyers who came back more than once', category: 'customers' },
  { id: 'product_photo', title: 'Take product photos on your phone', desc: 'Good photos help you sell more', category: 'marketing' },
  { id: 'savings', title: 'Save money regularly (weekly or monthly)', desc: 'Even KES 100/week builds your financial profile', category: 'savings' },
  { id: 'chama', title: 'Join or start a savings group (chama)', desc: 'Group savings builds trust and credit history', category: 'savings' },
  { id: 'breakeven', title: 'Calculate your break-even point', desc: 'Know the minimum you need to sell to cover costs', category: 'records' },
]

const FSP_LIST = [
  { name: 'Kenya Women Microfinance Bank (KWFT)', desc: 'Loans for women. No land title needed. Group guarantee model.', women: true, type: 'Lending', contact: 'Visit branch or call 0703 069 100' },
  { name: 'AFC WAAW Programme', desc: 'Government agri-loans for women. 2-3% below bank rates.', women: true, type: 'Lending', contact: 'Visit AFC branch or call 020 3276 000' },
  { name: 'DigiFarm by Safaricom', desc: 'Market access, inputs, crop insurance, and credit. Dial *944#.', women: false, type: 'Marketplace + Credit', contact: 'Dial *944# on your phone' },
  { name: 'M-Shwari', desc: 'Save and borrow through M-PESA. Build a savings history.', women: false, type: 'Savings + Loans', contact: 'Access via M-PESA > Loans and Savings' },
  { name: 'KCB Chama', desc: 'Digital savings groups. Save together, borrow together.', women: false, type: 'Group Savings', contact: 'Download KCB App or visit branch' },
  { name: 'Equity Bank — Fanikisha Jamii', desc: 'Digital banking training and accounts for women traders.', women: true, type: 'Banking + Training', contact: 'Visit Equity branch or call 0763 000 000' },
  { name: 'Apollo Agriculture', desc: 'Seeds, fertilizer, and insurance on credit. No collateral needed.', women: false, type: 'Input Financing', contact: 'Download Apollo app or call 0800 720 720' },
  { name: 'ACRE Africa (Bima Pima)', desc: 'Crop insurance from KES 50. Protects against weather loss.', women: false, type: 'Insurance', contact: 'Available through agro-dealers' },
  { name: 'Twiga Foods', desc: 'Sell your produce directly to urban vendors. M-PESA payment in 48hrs.', women: false, type: 'Market Access', contact: 'Download Twiga App or call 0709 888 888' },
  { name: 'Bidhaa Sasa', desc: 'Asset finance for women. Buy farming tools and equipment on credit.', women: true, type: 'Asset Finance', contact: 'Visit bidhaa-sasa.com' },
]

export default function PesaReady() {
  const [completed, setCompleted] = useStorage('pesa_checklist', [])
  const [tab, setTab] = useState('score')
  const [expandedFSP, setExpandedFSP] = useState(null)

  const score = useMemo(() => Math.round((completed.length / CHECKLIST.length) * 100), [completed])

  const level = useMemo(() => {
    if (score >= 80) return { name: 'Credit Ready', color: 'var(--green)', bg: 'var(--green-light)', emoji: 'You are ready to approach a lender!' }
    if (score >= 50) return { name: 'Building', color: 'var(--orange)', bg: 'var(--orange-light)', emoji: 'You are making progress. Keep going!' }
    return { name: 'Getting Started', color: 'var(--blue)', bg: 'var(--blue-light)', emoji: 'Start with the first few steps below.' }
  }, [score])

  const toggleCheck = (id) => {
    setCompleted(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  const categories = [
    { key: 'payments', label: 'Digital Payments', icon: '💳' },
    { key: 'records', label: 'Financial Records', icon: '📊' },
    { key: 'customers', label: 'Customer Base', icon: '👥' },
    { key: 'marketing', label: 'Digital Marketing', icon: '📱' },
    { key: 'savings', label: 'Savings & Credit', icon: '🏦' },
  ]

  const renderFSP = (fsp, i) => (
    <div className="card" key={i} onClick={() => setExpandedFSP(expandedFSP === fsp.name ? null : fsp.name)} style={{ cursor: 'pointer' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700 }}>{fsp.name}</div>
          <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 2 }}>{fsp.desc}</div>
        </div>
        <ChevronRight size={16} color="var(--gray-400)" style={{ transform: expandedFSP === fsp.name ? 'rotate(90deg)' : 'none', transition: '0.2s' }} />
      </div>
      {expandedFSP === fsp.name && (
        <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--gray-200)', fontSize: 13 }}>
          <div><strong>Type:</strong> {fsp.type}</div>
          <div style={{ marginTop: 4 }}><strong>How to reach:</strong> {fsp.contact}</div>
        </div>
      )}
    </div>
  )

  return (
    <div>
      <div className="tool-header">
        <h1 style={{ color: 'var(--blue)' }}>PesaReady</h1>
        <p>Build your path to financial access.</p>
      </div>

      <div className="card" style={{ background: level.bg, borderColor: level.color, textAlign: 'center' }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: level.color, textTransform: 'uppercase' }}>Your Credit Readiness</div>
        <div style={{ fontSize: 48, fontWeight: 700, color: level.color, lineHeight: 1.1 }}>{score}%</div>
        <div className="progress-bar" style={{ margin: '12px 0 8px' }}>
          <div className="progress-fill" style={{ width: `${score}%`, background: level.color }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--gray-500)' }}>
          <span>Getting Started</span><span>Building</span><span>Credit Ready</span>
        </div>
        <div style={{ marginTop: 12, fontSize: 14, color: level.color, fontWeight: 600 }}>{level.name} — {level.emoji}</div>
        <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 4 }}>{completed.length} of {CHECKLIST.length} steps completed</div>
      </div>

      <div className="tab-row">
        <button className={`tab-btn ${tab === 'score' ? 'active' : ''}`} onClick={() => setTab('score')}>Checklist</button>
        <button className={`tab-btn ${tab === 'fsp' ? 'active' : ''}`} onClick={() => setTab('fsp')}>Financial Services</button>
        <button className={`tab-btn ${tab === 'learn' ? 'active' : ''}`} onClick={() => setTab('learn')}>Learn</button>
      </div>

      {tab === 'score' && (
        <>
          <div className="card" style={{ background: 'var(--blue-light)', marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Building2 size={18} color="var(--blue)" />
              <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--blue)' }}>What a lender wants to see</h3>
            </div>
            <ul style={{ fontSize: 13, color: 'var(--gray-700)', paddingLeft: 20, margin: 0, lineHeight: 1.8 }}>
              <li>Consistent M-PESA transaction history</li>
              <li>Proof you can track income vs expenses</li>
              <li>Regular savings (even small amounts)</li>
              <li>A customer base that keeps coming back</li>
              <li>Business separate from personal spending</li>
            </ul>
          </div>
          {categories.map(cat => {
            const items = CHECKLIST.filter(c => c.category === cat.key)
            const done = items.filter(c => completed.includes(c.id)).length
            return (
              <div key={cat.key} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <h3 style={{ fontSize: 14, fontWeight: 700 }}>{cat.icon} {cat.label}</h3>
                  <span style={{ fontSize: 12, color: 'var(--gray-500)' }}>{done}/{items.length}</span>
                </div>
                {items.map(item => (
                  <div className="checklist-item" key={item.id}>
                    <div className={`check-circle ${completed.includes(item.id) ? 'done' : ''}`} onClick={() => toggleCheck(item.id)}>
                      {completed.includes(item.id) && <Check size={14} />}
                    </div>
                    <div className="text" onClick={() => toggleCheck(item.id)} style={{ cursor: 'pointer' }}>
                      <h4 style={{ textDecoration: completed.includes(item.id) ? 'line-through' : 'none', opacity: completed.includes(item.id) ? 0.6 : 1 }}>{item.title}</h4>
                      <p>{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            )
          })}
        </>
      )}

      {tab === 'fsp' && (
        <>
          <div className="card" style={{ background: '#FFF8E1', marginBottom: 12 }}>
            <div style={{ fontSize: 13, color: 'var(--gray-700)' }}>
              <strong>Build your records first, then approach a lender.</strong> The more steps you complete in the checklist, the better your chances of getting approved.
            </div>
          </div>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}><Shield size={14} style={{ color: 'var(--orange)' }} /> Women-Focused Providers</h3>
          {FSP_LIST.filter(f => f.women).map(renderFSP)}
          <h3 style={{ fontSize: 14, fontWeight: 700, margin: '16px 0 8px' }}>Other Providers</h3>
          {FSP_LIST.filter(f => !f.women).map(renderFSP)}
        </>
      )}

      {tab === 'learn' && (
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}><BookOpen size={14} /> What You Should Know</h3>
          <div style={{ borderBottom: '1px solid var(--gray-100)', paddingBottom: 12, marginBottom: 12 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700 }}>Why separate business and personal money?</h4>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>When your business money and personal money are in the same M-PESA, you cannot tell if your business made a profit or a loss. A lender cannot tell either. Separating them is the single most important thing you can do.</p>
          </div>
          <div style={{ borderBottom: '1px solid var(--gray-100)', paddingBottom: 12, marginBottom: 12 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700 }}>What is a break-even point?</h4>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>It is the minimum amount you need to sell to cover all your costs (stock, transport, rent, wages). Anything you sell above this point is profit. Use BizCash to find yours.</p>
          </div>
          <div style={{ borderBottom: '1px solid var(--gray-100)', paddingBottom: 12, marginBottom: 12 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700 }}>What does a lender look at?</h4>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>Lenders want to see: (1) That money flows through your business regularly. (2) That you can repay — you have more money coming in than going out. (3) That you save consistently. (4) That your business has been running for some time.</p>
          </div>
          <div style={{ borderBottom: '1px solid var(--gray-100)', paddingBottom: 12, marginBottom: 12 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700 }}>How does M-PESA Till Number help?</h4>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>An M-PESA Till creates a separate record of all business payments. This record is visible to Safaricom and financial partners. It builds your "financial identity" — proof that your business is real and active.</p>
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 700 }}>What is a chama and why does it matter?</h4>
            <p style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>A chama is a savings group where members contribute regularly and take turns receiving the pool. It builds savings discipline and creates a credit history. Many lenders like KWFT use chama membership as proof of reliability.</p>
          </div>
        </div>
      )}
    </div>
  )
}
