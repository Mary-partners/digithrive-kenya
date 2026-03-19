import { useState, useMemo } from 'react'
import { Plus, Phone, MessageCircle, Star, Search, UserPlus, ShoppingBag, Bell } from 'lucide-react'
import { useStorage, formatKES, formatDate } from './useStorage'

export default function SokoConnect() {
  const [customers, setCustomers] = useStorage('soko_customers', [])
  const [sales, setSales] = useStorage('soko_sales', [])
  const [showAdd, setShowAdd] = useState(false)
  const [showSale, setShowSale] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState(null)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('customers')

  const stats = useMemo(() => {
    const now = new Date()
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString()
    const recentSales = sales.filter(s => s.date >= thirtyDaysAgo)
    const repeatBuyers = new Set(sales.map(s => s.customerId)).size
    const totalRevenue = recentSales.reduce((s, r) => s + r.amount, 0)
    return { total: customers.length, repeat: repeatBuyers, revenue: totalRevenue, recent: recentSales.length }
  }, [customers, sales])

  const filteredCustomers = useMemo(() => {
    if (!search) return customers
    const q = search.toLowerCase()
    return customers.filter(c => c.name.toLowerCase().includes(q) || c.phone.includes(q))
  }, [customers, search])

  const customerSalesMap = useMemo(() => {
    const map = {}
    sales.forEach(s => {
      if (!map[s.customerId]) map[s.customerId] = { count: 0, total: 0, last: s.date }
      map[s.customerId].count++
      map[s.customerId].total += s.amount
      if (s.date > map[s.customerId].last) map[s.customerId].last = s.date
    })
    return map
  }, [sales])

  const handleAddCustomer = (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const customer = { id: Date.now(), name: fd.get('name'), phone: fd.get('phone'), location: fd.get('location'), product: fd.get('product'), tag: fd.get('tag'), added: new Date().toISOString() }
    setCustomers([customer, ...customers])
    setShowAdd(false)
  }

  const handleAddSale = (e) => {
    e.preventDefault()
    const fd = new FormData(e.target)
    const sale = { id: Date.now(), customerId: selectedCustomer.id, customerName: selectedCustomer.name, product: fd.get('product'), amount: Number(fd.get('amount')), date: new Date().toISOString() }
    setSales([sale, ...sales])
    setShowSale(false)
    setSelectedCustomer(null)
  }

  const needsFollowUp = useMemo(() => {
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    return customers.filter(c => {
      const info = customerSalesMap[c.id]
      if (!info) return true
      return info.last < sevenDaysAgo
    })
  }, [customers, customerSalesMap])

  return (
    <div>
      <div className="tool-header">
        <h1 style={{ color: 'var(--orange)' }}>SokoConnect</h1>
        <p>Know your customers. Grow your sales.</p>
      </div>

      <div className="stat-row">
        <div className="stat-box" style={{ background: 'var(--orange-light)' }}>
          <div className="label" style={{ color: 'var(--orange)' }}>Customers</div>
          <div className="value" style={{ color: 'var(--orange)' }}>{stats.total}</div>
        </div>
        <div className="stat-box" style={{ background: 'var(--green-light)' }}>
          <div className="label" style={{ color: 'var(--green)' }}>30-Day Sales</div>
          <div className="value" style={{ color: 'var(--green)' }}>{formatKES(stats.revenue)}</div>
        </div>
      </div>

      {needsFollowUp.length > 0 && (
        <div className="card" style={{ background: '#FFF8E1', borderColor: '#F9A825' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Bell size={18} color="#F9A825" />
            <div>
              <div style={{ fontSize: 14, fontWeight: 700 }}>{needsFollowUp.length} customers need follow-up</div>
              <div style={{ fontSize: 12, color: 'var(--gray-600)' }}>
                {needsFollowUp.slice(0, 3).map(c => c.name).join(', ')}
                {needsFollowUp.length > 3 ? ` +${needsFollowUp.length - 3} more` : ''}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="tab-row">
        <button className={`tab-btn ${tab === 'customers' ? 'active' : ''}`} onClick={() => setTab('customers')}>Customers ({customers.length})</button>
        <button className={`tab-btn ${tab === 'sales' ? 'active' : ''}`} onClick={() => setTab('sales')}>Sales History</button>
      </div>

      {tab === 'customers' && (
        <>
          <div style={{ position: 'relative', marginBottom: 12 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--gray-400)' }} />
            <input placeholder="Search customer name or phone..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ width: '100%', padding: '10px 12px 10px 36px', border: '1.5px solid var(--gray-300)', borderRadius: 8, fontSize: 14 }} />
          </div>

          <button className="btn btn-orange" style={{ marginBottom: 12 }} onClick={() => setShowAdd(true)}>
            <UserPlus size={18} /> Add New Customer
          </button>

          <div className="card">
            {filteredCustomers.length === 0 ? (
              <div className="empty-state"><p>No customers yet. Add your first buyer!</p></div>
            ) : (
              filteredCustomers.map(c => {
                const info = customerSalesMap[c.id]
                return (
                  <div className="list-item" key={c.id}>
                    <div className="left">
                      <div className="primary">
                        {c.name}
                        {info && info.count >= 3 && (
                          <span className="badge" style={{ background: 'var(--orange-light)', color: 'var(--orange)', marginLeft: 6 }}>
                            <Star size={10} style={{ marginRight: 2 }} /> Loyal
                          </span>
                        )}
                      </div>
                      <div className="secondary">
                        {c.product} · {c.location}
                        {info ? ` · ${info.count} orders · Last: ${formatDate(info.last)}` : ' · No orders yet'}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button onClick={() => { setSelectedCustomer(c); setShowSale(true) }}
                        style={{ background: 'var(--green-light)', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer' }}>
                        <ShoppingBag size={14} color="var(--green)" />
                      </button>
                      {c.phone && (
                        <a href={`https://wa.me/254${c.phone.replace(/^0/, '')}`}
                          style={{ background: '#E8F5E9', border: 'none', borderRadius: 8, padding: '6px 10px', display: 'flex', alignItems: 'center' }}>
                          <MessageCircle size={14} color="#25D366" />
                        </a>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </>
      )}

      {tab === 'sales' && (
        <div className="card">
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Recent Sales</h3>
          {sales.length === 0 ? (
            <div className="empty-state"><p>No sales recorded yet.</p></div>
          ) : (
            sales.slice(0, 20).map(s => (
              <div className="list-item" key={s.id}>
                <div className="left">
                  <div className="primary">{s.customerName}</div>
                  <div className="secondary">{s.product} · {formatDate(s.date)}</div>
                </div>
                <span className="amount income">+{formatKES(s.amount)}</span>
              </div>
            ))
          )}
        </div>
      )}

      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Add New Customer</h2>
            <form onSubmit={handleAddCustomer}>
              <div className="form-group"><label>Customer name</label><input name="name" required placeholder="e.g. Joyce Wanjiku" autoFocus /></div>
              <div className="form-group"><label>Phone number</label><input name="phone" type="tel" placeholder="e.g. 0712345678" /></div>
              <div className="form-group"><label>Location / Market</label><input name="location" placeholder="e.g. Gikomba Market" /></div>
              <div className="form-group"><label>What do they usually buy?</label><input name="product" required placeholder="e.g. Tomatoes, Eggs" /></div>
              <div className="form-group"><label>Customer type</label>
                <select name="tag">
                  <option value="regular">Regular buyer</option>
                  <option value="wholesale">Wholesale</option>
                  <option value="new">New customer</option>
                  <option value="restaurant">Restaurant/Hotel</option>
                </select>
              </div>
              <button type="submit" className="btn btn-orange">Save Customer</button>
            </form>
          </div>
        </div>
      )}

      {showSale && selectedCustomer && (
        <div className="modal-overlay" onClick={() => { setShowSale(false); setSelectedCustomer(null) }}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Record Sale — {selectedCustomer.name}</h2>
            <form onSubmit={handleAddSale}>
              <div className="form-group"><label>What did they buy?</label><input name="product" required placeholder="e.g. 5kg tomatoes" autoFocus /></div>
              <div className="form-group"><label>Amount paid (KES)</label><input name="amount" type="number" required placeholder="e.g. 500" min="1" /></div>
              <button type="submit" className="btn btn-green">Save Sale</button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
