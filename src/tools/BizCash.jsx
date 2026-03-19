import { useState, useMemo } from 'react'
import { Plus, ArrowDownCircle, ArrowUpCircle, Trash2, X, BarChart3 } from 'lucide-react'
import { useStorage, formatKES, formatDate, getWeekStart, getMonthStart } from './useStorage'

const PRODUCT_CATEGORIES = [
  'Tomatoes', 'Onions', 'Sukuma Wiki', 'Potatoes', 'Maize', 'Beans',
  'Milk/Dairy', 'Eggs', 'Chicken', 'Fish', 'Fruits', 'Juices',
  'Baked goods', 'Sauces/Spices', 'Dried foods', 'Other'
]

const EXPENSE_CATEGORIES = [
  'Stock/Inputs', 'Transport', 'Rent/Space', 'Phone/Airtime',
  'Packaging', 'Spoilage/Waste', 'Wages/Help', 'Other'
]

export default function BizCash() {
  const [records, setRecords] = useStorage('bizcash_records', [])
  const [showAdd, setShowAdd] = useState(false)
  const [type, setType] = useState('income')
  const [period, setPeriod] = useState('week')
  const [showReport, setShowReport] = useState(false)

  const filtered = useMemo(() => {
    const cutoff = period === 'week' ? getWeekStart() : getMonthStart()
    return records.filter(r => r.date >= cutoff)
  }, [records, period])

  const totals = useMemo(() => {
    const income = filtered.filter(r => r.type === 'income').reduce((s, r) => s + r.amount, 0)
    const expense = filtered.filter(r => r.type === 'expense').reduce((s, r) => s + r.amount, 0)
    return { income, expense, profit: income - expense }
  }, [filtered])

  const productBreakdown = useMemo(() => {
    const map = {}
    filtered.filter(r => r.type === 'income').forEach(r => {
      map[r.category] = (map[r.category] || 0) + r.amount
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [filtered])

  const expenseBreakdown = useMemo(() => {
    const map = {}
    filtered.filter(r => r.type === 'expense').forEach(r => {
      map[r.category] = (map[r.category] || 0) + r.amount
    })
    return Object.entries(map).sort((a, b) => b[1] - a[1])
  }, [filtered])

  const handleAdd = (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const record = {
      id: Date.now(),
      type,
      amount: Number(fd.get('amount')),
      category: fd.get('category'),
      note: fd.get('note') || '',
      date: new Date().toISOString(),
    }
    setRecords([record, ...records])
    setShowAdd(false)
  }

  const deleteRecord = (id) => {
    setRecords(records.filter(r => r.id !== id))
  }

  return (
    <div>
      <div className="tool-header">
        <h1 style={{ color: 'var(--green)' }}>BizCash</h1>
        <p>Track your money. See your profit.</p>
      </div>

      {/* Period Toggle */}
      <div className="tab-row">
        <button className={`tab-btn ${period === 'week' ? 'active' : ''}`} onClick={() => setPeriod('week')}>This Week</button>
        <button className={`tab-btn ${period === 'month' ? 'active' : ''}`} onClick={() => setPeriod('month')}>This Month</button>
      </div>

      {/* Stats */}
      <div className="stat-row">
        <div className="stat-box" style={{ background: 'var(--green-light)' }}>
          <div className="label" style={{ color: 'var(--green)' }}>Money In</div>
          <div className="value" style={{ color: 'var(--green)' }}>{formatKES(totals.income)}</div>
        </div>
        <div className="stat-box" style={{ background: 'var(--red-light)' }}>
          <div className="label" style={{ color: 'var(--red)' }}>Money Out</div>
          <div className="value" style={{ color: 'var(--red)' }}>{formatKES(totals.expense)}</div>
        </div>
      </div>

      <div className="card" style={{
        background: totals.profit >= 0 ? 'var(--green-bg)' : 'var(--red-light)',
        borderColor: totals.profit >= 0 ? 'var(--green)' : 'var(--red)',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: totals.profit >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {totals.profit >= 0 ? 'YOUR PROFIT' : 'YOUR LOSS'}
        </div>
        <div style={{ fontSize: 28, fontWeight: 700, color: totals.profit >= 0 ? 'var(--green)' : 'var(--red)' }}>
          {formatKES(totals.profit)}
        </div>
        {totals.income > 0 && (
          <div style={{ fontSize: 12, color: 'var(--gray-600)', marginTop: 4 }}>
            Margin: {Math.round((totals.profit / totals.income) * 100)}% —
            For every KES 100 you earn, you keep KES {Math.round((totals.profit / totals.income) * 100)}
          </div>
        )}
      </div>

      {/* Report Button */}
      {filtered.length > 0 && (
        <button className="btn btn-outline" style={{ marginBottom: 12 }} onClick={() => setShowReport(true)}>
          <BarChart3 size={16} /> View Product Report
        </button>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button className="btn btn-green" style={{ flex: 1 }} onClick={() => { setType('income'); setShowAdd(true) }}>
          <ArrowDownCircle size={18} /> Money In
        </button>
        <button className="btn" style={{ flex: 1, background: 'var(--red)', color: 'white' }} onClick={() => { setType('expense'); setShowAdd(true) }}>
          <ArrowUpCircle size={18} /> Money Out
        </button>
      </div>

      {/* Recent Records */}
      <div className="card">
        <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Recent Transactions</h3>
        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No records yet. Tap "Money In" or "Money Out" to start tracking.</p>
          </div>
        ) : (
          filtered.slice(0, 15).map(r => (
            <div className="list-item" key={r.id}>
              <div className="left">
                <div className="primary">{r.category}</div>
                <div className="secondary">{r.note && `${r.note} · `}{formatDate(r.date)}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`amount ${r.type}`}>
                  {r.type === 'income' ? '+' : '-'}{formatKES(r.amount)}
                </span>
                <button onClick={() => deleteRecord(r.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Record Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{type === 'income' ? 'Record Money In' : 'Record Money Out'}</h2>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Amount (KES)</label>
                <input name="amount" type="number" required placeholder="e.g. 500" min="1" autoFocus />
              </div>
              <div className="form-group">
                <label>{type === 'income' ? 'What did you sell?' : 'What did you spend on?'}</label>
                <select name="category" required>
                  <option value="">Select</option>
                  {(type === 'income' ? PRODUCT_CATEGORIES : EXPENSE_CATEGORIES).map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Note (optional)</label>
                <input name="note" placeholder="e.g. 10kg to Joyce" />
              </div>
              <button type="submit" className={`btn ${type === 'income' ? 'btn-green' : ''}`}
                style={type === 'expense' ? { background: 'var(--red)', color: 'white' } : {}}>
                Save Record
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Product Report Modal */}
      {showReport && (
        <div className="modal-overlay" onClick={() => setShowReport(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Product Report — {period === 'week' ? 'This Week' : 'This Month'}</h2>

            {productBreakdown.length > 0 && (
              <>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--green)', marginBottom: 8 }}>Income by Product</h3>
                {productBreakdown.map(([cat, amount]) => (
                  <div key={cat} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span>{cat}</span>
                      <span style={{ fontWeight: 700, color: 'var(--green)' }}>{formatKES(amount)}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{
                        width: `${(amount / totals.income) * 100}%`,
                        background: 'var(--green)'
                      }} />
                    </div>
                  </div>
                ))}
              </>
            )}

            {expenseBreakdown.length > 0 && (
              <>
                <h3 style={{ fontSize: 14, fontWeight: 700, color: 'var(--red)', margin: '16px 0 8px' }}>Expenses by Type</h3>
                {expenseBreakdown.map(([cat, amount]) => (
                  <div key={cat} style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                      <span>{cat}</span>
                      <span style={{ fontWeight: 700, color: 'var(--red)' }}>{formatKES(amount)}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{
                        width: `${(amount / totals.expense) * 100}%`,
                        background: 'var(--red)'
                      }} />
                    </div>
                  </div>
                ))}
              </>
            )}

            {totals.income > 0 && (
              <div className="card" style={{ background: 'var(--green-bg)', marginTop: 16, textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Break-even point</div>
                <div style={{ fontSize: 13, color: 'var(--gray-600)', marginTop: 4 }}>
                  You need to earn at least <strong>{formatKES(totals.expense)}</strong> before you start making profit.
                  {totals.profit > 0
                    ? ` You are above break-even by ${formatKES(totals.profit)}.`
                    : ` You are ${formatKES(Math.abs(totals.profit))} below break-even.`
                  }
                </div>
              </div>
            )}

            <button className="btn btn-outline" style={{ marginTop: 16 }} onClick={() => setShowReport(false)}>Close</button>
          </div>
        </div>
      )}
    </div>
  )
}
