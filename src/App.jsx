import { Toaster, toast } from 'react-hot-toast'
import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { supabase } from './supabaseClient'

// --- 1. THE KITCHEN TABLET VIEW ---
function KitchenView() {
  const [ingredients, setIngredients] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [selectedItem, setSelectedItem] = useState(null)
  const [employees, setEmployees] = useState([])
  const [selectedClerk, setSelectedClerk] = useState('Loading...')
  
  const [labelMode, setLabelMode] = useState('use_by')

  useEffect(() => {
    const fetchData = async () => {
      const { data: ingData } = await supabase.from('ingredients').select().eq('is_active', true)
      if (ingData) setIngredients(ingData)
      const { data: empData } = await supabase.from('employees').select().order('id', { ascending: true })
      if (empData && empData.length > 0) {
        setEmployees(empData)
        setSelectedClerk(empData[0].name)
      }
    }
    fetchData()
  }, [])

  const uniqueCategories = [...new Set(ingredients.map(ing => ing.category).filter(Boolean))]

  const getPremiumStyle = (index) => {
    const styles = [
      'bg-gradient-to-br from-slate-700 to-slate-900 text-white border-slate-950',
      'bg-gradient-to-br from-blue-600 to-blue-800 text-white border-blue-900',
      'bg-gradient-to-br from-emerald-600 to-emerald-800 text-white border-emerald-900',
      'bg-gradient-to-br from-amber-500 to-orange-600 text-white border-orange-700',
      'bg-gradient-to-br from-rose-600 to-rose-800 text-white border-rose-900',
    ]
    return styles[index % styles.length]
  }

  const itemsToShow = ingredients.filter(ing => ing.category === selectedCategory)

  const getCalculatedDates = (shelfLifeHours) => {
    const now = new Date()
    const useBy = new Date(now.getTime() + (shelfLifeHours * 60 * 60 * 1000))
    const formatOpts = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    return {
      prepDate: now.toLocaleString('en-US', formatOpts),
      useByDate: useBy.toLocaleString('en-US', formatOpts)
    }
  }

  const getDefrostDates = (defrostHours) => {
    const now = new Date()
    const prepBy = new Date(now.getTime() + ((defrostHours || 24) * 60 * 60 * 1000)) 
    const formatOpts = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    return {
      oofDate: now.toLocaleString('en-US', formatOpts),
      prepByDate: prepBy.toLocaleString('en-US', formatOpts)
    }
  }

  return (
    <div 
      className="min-h-screen flex flex-col font-sans print:bg-white print:bg-none"
      style={{
        backgroundImage: "linear-gradient(rgba(248, 250, 252, 0.85), rgba(248, 250, 252, 0.95)), url('/my-kitchen.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      
      <header className="bg-slate-900 text-white p-5 flex justify-between items-center shadow-lg print:hidden z-10">
        <div className="flex items-center space-x-4">
          <h1 className="text-3xl font-extrabold tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400">NEOPREP</h1>
          <span className="bg-emerald-500 text-emerald-50 text-xs px-3 py-1 rounded-full font-bold animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]">Food Safety Labeling System</span>
        </div>
        <div className="text-xl font-mono bg-slate-950 px-5 py-2 rounded-xl shadow-inner text-slate-300 border border-slate-800">
          {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </header>

      <main className="flex-1 p-8 print:p-0">
        
        {!selectedCategory && !selectedItem && (
          <div className="max-w-7xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center space-x-2 print:hidden">
              <span className="w-8 h-1 bg-blue-600 rounded-full inline-block"></span>
              <span>Select Category</span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 print:hidden">
              {uniqueCategories.map((cat, index) => (
                <button key={cat} onClick={() => setSelectedCategory(cat)} className={`h-40 rounded-2xl shadow-lg flex items-center justify-center text-3xl font-extrabold tracking-wide transform active:scale-95 transition-all duration-200 hover:shadow-xl hover:-translate-y-1 border-b-4 ${getPremiumStyle(index)}`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedCategory && !selectedItem && (
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center mb-8 print:hidden">
              <button onClick={() => setSelectedCategory(null)} className="bg-white text-slate-700 px-6 py-3 rounded-xl text-lg font-bold mr-6 shadow-sm border border-slate-200 hover:bg-slate-100 hover:text-slate-900 transition-all">← Back</button>
              <h2 className="text-3xl font-extrabold text-slate-800 flex items-center space-x-3">
                <span className="w-8 h-1 bg-emerald-500 rounded-full inline-block"></span>
                <span>{selectedCategory}</span>
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 print:hidden">
              {itemsToShow.map((item) => (
                <button 
                  key={item.id} 
                  onClick={() => { setSelectedItem(item); setLabelMode('use_by'); }} 
                  className="h-32 bg-white/90 backdrop-blur-sm rounded-2xl shadow-sm border-2 border-slate-200 flex flex-col items-center justify-center transform active:scale-95 hover:border-slate-800 hover:shadow-md transition-all duration-200"
                >
                  <span className="text-2xl font-bold text-slate-800 text-center px-4 leading-tight">{item.item_name}</span>
                  
                  {/* SMART HIDE: Only show Thaw text if hours > 0 */}
                  <span className="text-slate-500 mt-2 font-semibold text-sm">
                    Life: {item.shelf_life_hours}h 
                    {item.defrost_life_hours > 0 && ` | Thaw: ${item.defrost_life_hours}h`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedItem && (
          <div className="max-w-5xl mx-auto flex flex-col md:flex-row gap-10 items-start">
            <div className="w-full md:w-1/2 bg-white/95 backdrop-blur-sm p-8 rounded-3xl shadow-xl border border-slate-100 print:hidden">
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200">
                 <button onClick={() => setSelectedItem(null)} className="text-blue-600 font-bold text-lg hover:text-blue-800 transition-colors flex items-center">← Back to {selectedCategory}</button>
              </div>

              <div className="mb-8">
                <label className="block text-slate-500 font-bold mb-3 text-sm uppercase tracking-wider">1. Print Mode</label>
                
                {/* SMART HIDE: Dynamically change grid columns based on if Defrost is available */}
                <div className={`grid gap-3 ${selectedItem.defrost_life_hours > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                  <button onClick={() => setLabelMode('use_by')} className={`py-4 rounded-xl border-2 font-bold transition-all ${labelMode === 'use_by' ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>USE-BY</button>
                  
                  {/* SMART HIDE: Only render the DEFROST button if hours > 0 */}
                  {selectedItem.defrost_life_hours > 0 && (
                    <button onClick={() => setLabelMode('defrost')} className={`py-4 rounded-xl border-2 font-bold transition-all ${labelMode === 'defrost' ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>DEFROST</button>
                  )}

                  <button onClick={() => setLabelMode('simple')} className={`py-4 rounded-xl border-2 font-bold transition-all ${labelMode === 'simple' ? 'bg-orange-500 text-white border-orange-500 shadow-md' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'}`}>SIMPLE</button>
                </div>
              </div>

              <div className="mb-8">
                <label className="block text-slate-500 font-bold mb-3 text-sm uppercase tracking-wider">2. Prepared By</label>
                <div className="grid grid-cols-2 gap-3">
                  {employees.map(emp => (
                    <button key={emp.id} onClick={() => setSelectedClerk(emp.name)} className={`py-3 px-4 rounded-xl border-2 font-bold transition-all flex flex-col items-center justify-center ${selectedClerk === emp.name ? 'bg-slate-800 text-white border-slate-800 shadow-md' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}`}>
                      <span>{emp.name}</span>
                      {emp.role && <span className={`text-xs mt-1 ${selectedClerk === emp.name ? 'text-slate-300' : 'text-slate-400'}`}>{emp.role}</span>}
                    </button>
                  ))}
                </div>
              </div>
              
              <button onClick={() => window.print()} className="w-full bg-emerald-500 text-white text-2xl font-extrabold tracking-wide py-6 rounded-2xl shadow-lg shadow-emerald-500/30 hover:bg-emerald-600 hover:shadow-xl hover:shadow-emerald-600/40 active:transform active:scale-95 transition-all mt-4 flex justify-center items-center gap-3">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"></path></svg>
                PRINT LABEL
              </button>
            </div>

            <div className="w-full md:w-1/2 flex justify-center mt-8 md:mt-0">
            <style>
  {`
    @media print {
      /* 1. Force the page size to exactly 60mm x 40mm */
      @page { 
        margin: 0; 
        size: 60mm 40mm; 
      }

      /* 2. Hide every single thing in the app */
      body * {
        visibility: hidden;
      }

      /* 3. Except for the specific label box and its children */
      .print-label, .print-label * {
        visibility: visible;
      }

      /* 4. Force the label box to the top-left corner of the print area */
      .print-label {
        position: absolute;
        left: 0;
        top: 0;
        width: 60mm !important;
        height: 40mm !important;
        margin: 0 !important;
        padding: 4mm !important; /* Adjust padding for your specific sticker margins */
        border: none !important;
        background: white !important;
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }

      /* 5. Hide the background image and gradients specifically */
      div[style*="background-image"] {
        background-image: none !important;
        background-color: white !important;
      }
    }
  `}
</style>
              
<div className="print-label bg-white border-4 border-black p-3 w-[300px] h-[200px] shadow-2xl flex flex-col print:shadow-none print:border-none print:w-[60mm] print:h-[40mm] print:p-1 print:m-0 box-border overflow-hidden">
                <div className="border-b-4 border-black print:border-b-2 pb-1 mb-1 text-center">
                  <h3 className="font-extrabold text-2xl print:text-[12px] uppercase tracking-wider text-black leading-tight truncate">{selectedItem.item_name}</h3>
                </div>

                <div className="flex-1 flex flex-col justify-center">
                  {labelMode === 'use_by' && (
                    <>
                      <div className="mb-1 text-black leading-tight flex justify-between items-end">
                        <span className="font-bold text-sm print:text-[8px] block">PREP:</span>
                        <span className="text-sm print:text-[8px] font-semibold tracking-tight">{getCalculatedDates(selectedItem.shelf_life_hours).prepDate}</span>
                      </div>
                      <div className="bg-gray-100 print:bg-white p-1 border-2 print:border print:border-gray-400 border-black flex justify-between items-center">
                        <span className="font-bold text-sm print:text-[8px] block text-black">USE BY:</span>
                        <span className="text-lg print:text-[9px] font-extrabold tracking-tight text-black">{getCalculatedDates(selectedItem.shelf_life_hours).useByDate}</span>
                      </div>
                    </>
                  )}

                  {labelMode === 'defrost' && (
                    <>
                      <div className="mb-1 text-black leading-tight flex justify-between items-end">
                        <span className="font-bold text-sm print:text-[8px] block">OOF:</span>
                        <span className="text-sm print:text-[8px] font-semibold tracking-tight">{getDefrostDates(selectedItem.defrost_life_hours).oofDate}</span>
                      </div>
                      <div className="bg-blue-50 print:bg-white p-1 border-2 print:border print:border-gray-400 border-black flex justify-between items-center">
                        <span className="font-bold text-sm print:text-[8px] block text-black">PREP BY:</span>
                        <span className="text-lg print:text-[9px] font-extrabold tracking-tight text-black">{getDefrostDates(selectedItem.defrost_life_hours).prepByDate}</span>
                      </div>
                    </>
                  )}

                  {labelMode === 'simple' && (
                    <div className="flex-1 flex items-center justify-center">
                      <span className="text-xl print:text-[11px] font-extrabold tracking-tight text-black text-center">
                        {getCalculatedDates(selectedItem.shelf_life_hours).useByDate}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-end border-t-2 border-black print:border-t pt-1 mt-1">
                  <div className="text-black font-bold text-sm print:text-[8px]">
                    EMP: <span className="font-normal">{selectedClerk}</span>
                  </div>
                  <div>
                    <span className="text-black font-bold text-[10px] print:text-[6px] tracking-widest border border-black print:border-gray-500 px-1 rounded print:rounded-none">NEOPREP</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}
      </main>
      
      {!selectedItem && (
        <footer className="bg-white/95 backdrop-blur-sm px-8 py-4 flex justify-between items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] print:hidden border-t border-slate-200 mt-auto">
          <div className="text-slate-400 text-sm font-bold tracking-wider">NEOPREP BY IT NEO KUTA JELANTIK</div>
          <Link to="/admin" className="text-slate-500 hover:text-slate-900 font-bold px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors flex items-center gap-2">
            ⚙️ System Admin
          </Link>
        </footer>
      )}
    </div>
  )
}

// --- 2. THE ADMIN VIEW ---
function AdminView() {
  // --- AUTHENTICATION STATE ---
  const [session, setSession] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // --- DASHBOARD STATE ---
  const [activeTab, setActiveTab] = useState('ingredients')
  const [ingredients, setIngredients] = useState([])
  const [employees, setEmployees] = useState([])
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null) 
  const [newItem, setNewItem] = useState({ item_name: '', category: '', shelf_life_hours: 24, defrost_life_hours: 0 })
  const [newEmployee, setNewEmployee] = useState({ name: '', role: '' })

  // --- AUTHENTICATION LISTENER ---
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })
    return () => subscription.unsubscribe()
  }, [])

  // --- FETCH DATA (Only runs if logged in) ---
  const fetchData = async () => {
    if (!session) return
    const { data: iData } = await supabase.from('ingredients').select().order('id', { ascending: true })
    if (iData) setIngredients(iData)
    const { data: eData } = await supabase.from('employees').select().order('id', { ascending: true })
    if (eData) setEmployees(eData)
  }

  useEffect(() => {
    if (session) fetchData()
  }, [session])

  // --- LOGIN & LOGOUT HANDLERS ---
  const handleLogin = async (e) => {
    e.preventDefault()
    setIsLoggingIn(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Secure connection established.')
    }
    setIsLoggingIn(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('Logged out successfully.')
  }

  const closeModal = () => { setIsModalOpen(false); setEditingId(null); setNewItem({ item_name: '', category: '', shelf_life_hours: 24, defrost_life_hours: 0 }); setNewEmployee({ name: '', role: '' }); }
  const handleEditClick = (item) => { setEditingId(item.id); if (activeTab === 'ingredients') { setNewItem({ item_name: item.item_name, category: item.category || '', shelf_life_hours: item.shelf_life_hours || 0, defrost_life_hours: item.defrost_life_hours || 0 }) } else { setNewEmployee({ name: item.name, role: item.role || '' }) } setIsModalOpen(true); }
  const handleDeleteClick = (id, displayName) => { setDeleteTarget({ id, name: displayName, table: activeTab === 'ingredients' ? 'ingredients' : 'employees' }); }
  
  const confirmDelete = async () => {
    const { error } = await supabase.from(deleteTarget.table).delete().eq('id', deleteTarget.id)
    if (!error) { fetchData(); toast.success(`${deleteTarget.name} deleted successfully!`); } else toast.error("Error deleting: " + error.message)
    setDeleteTarget(null)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (activeTab === 'ingredients') {
      const payload = { item_name: newItem.item_name, category: newItem.category, shelf_life_hours: Number(newItem.shelf_life_hours), defrost_life_hours: Number(newItem.defrost_life_hours) }
      if (editingId) {
        const { error } = await supabase.from('ingredients').update(payload).eq('id', editingId)
        if (!error) { closeModal(); fetchData(); toast.success('Ingredient updated!'); } else toast.error(error.message)
      } else {
        payload.is_active = true
        const { error } = await supabase.from('ingredients').insert([payload])
        if (!error) { closeModal(); fetchData(); toast.success('New ingredient added!'); } else toast.error(error.message)
      }
    } else {
      const payload = { name: newEmployee.name, role: newEmployee.role }
      if (editingId) {
        const { error } = await supabase.from('employees').update(payload).eq('id', editingId)
        if (!error) { closeModal(); fetchData(); toast.success('Employee updated!'); } else toast.error(error.message)
      } else {
        const { error } = await supabase.from('employees').insert([payload])
        if (!error) { closeModal(); fetchData(); toast.success('New employee added!'); } else toast.error(error.message)
      }
    }
  }

  // --- THE LOGIN SCREEN (Renders if no session exists) ---
  if (!session) {
    return (
      <div 
        className="min-h-screen flex flex-col items-center justify-center p-4 font-sans"
        style={{
          backgroundImage: "linear-gradient(rgba(248, 250, 252, 0.85), rgba(248, 250, 252, 0.95)), url('/my-kitchen.jpg')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed'
        }}
      >
        <Toaster position="top-right" />
        {/* Added backdrop-blur so the login box slightly blurs the image behind it */}
        <div className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl w-full max-w-md border-t-8 border-green-600">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-extrabold text-gray-800 tracking-wider mb-2">NEOPREP</h1>
            <p className="text-gray-500 font-medium">Digital Food Safety Labeling System</p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-gray-700 font-bold mb-2 text-sm uppercase tracking-wide">Email Address</label>
              <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white" placeholder="admin@neoprep.com" />
            </div>
            <div>
              <label className="block text-gray-700 font-bold mb-2 text-sm uppercase tracking-wide">Password</label>
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full border-2 border-gray-200 p-3 rounded-lg focus:border-blue-500 focus:outline-none transition bg-white" placeholder="••••••••" />
            </div>
            <button disabled={isLoggingIn} type="submit" className="w-full bg-red-600 text-white font-bold py-4 rounded-lg shadow-lg hover:bg-green-700 active:transform active:scale-95 transition mt-6 text-lg">
              {isLoggingIn ? 'Authenticating...' : 'Secure Login'}
            </button>
          </form>
          
          <div className="mt-8 text-center">
            <Link to="/" className="text-slate-500 hover:text-slate-800 font-semibold transition">← Return to Kitchen View</Link>
          </div>
        </div>
      </div>
    )
  }

  // --- THE SECURE DASHBOARD (Renders only if logged in) ---
  return (
    <div 
      className="min-h-screen p-8 relative font-sans"
      style={{
        backgroundImage: "linear-gradient(rgba(248, 250, 252, 0.85), rgba(248, 250, 252, 0.95)), url('/my-kitchen.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      <Toaster position="top-right" />

      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">System Administration</h1>
          <div className="space-x-4 flex items-center">
            <button onClick={() => { closeModal(); setIsModalOpen(true); }} className="bg-blue-600 text-white px-4 py-2 rounded font-bold shadow hover:bg-blue-700 transition">
              + Add {activeTab === 'ingredients' ? 'Item' : 'Employee'}
            </button>
            <Link to="/" className="bg-gray-600 text-white px-4 py-2 rounded font-bold shadow hover:bg-gray-700 transition">Kitchen</Link>
            <button onClick={handleLogout} className="text-red-600 border border-red-200 bg-white px-4 py-2 rounded font-bold shadow-sm hover:bg-red-50 transition">
              Logout
            </button>
          </div>
        </div>
        
        <div className="flex space-x-6 mb-6 border-b-2 border-slate-300">
          <button onClick={() => setActiveTab('ingredients')} className={`pb-2 text-xl font-bold transition ${activeTab === 'ingredients' ? 'text-blue-600 border-b-4 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>🥦 Ingredients</button>
          <button onClick={() => setActiveTab('employees')} className={`pb-2 text-xl font-bold transition ${activeTab === 'employees' ? 'text-blue-600 border-b-4 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>🙋 Employees</button>
        </div>
        
        {/* Added a subtle transparency to the table container so the background bleeds through slightly */}
        <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-xl overflow-hidden overflow-x-auto border border-gray-200">
          {activeTab === 'ingredients' && (
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-100 border-b-2 border-gray-200">
                <tr><th className="p-4 font-semibold text-gray-600">Label Text</th><th className="p-4 font-semibold text-gray-600">Category</th><th className="p-4 font-semibold text-gray-600">Shelf Life (hrs)</th><th className="p-4 font-semibold text-gray-600 text-center">Active</th><th className="p-4 font-semibold text-gray-600 text-center">Actions</th></tr>
              </thead>
              <tbody>
                {ingredients.map(ingredient => (
                  <tr key={ingredient.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                    <td className="p-4 text-sm text-gray-800 font-bold">{ingredient.item_name}</td><td className="p-4 text-sm text-gray-600">{ingredient.category || '-'}</td><td className="p-4 text-sm text-gray-600">{ingredient.shelf_life_hours || 0}</td>
                    <td className="p-4 text-sm text-gray-600 text-center"><input type="checkbox" checked={ingredient.is_active || false} readOnly className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded" /></td>
                    <td className="p-4 text-sm text-center">
                      <button onClick={() => handleEditClick(ingredient)} className="text-gray-600 border border-gray-300 px-3 py-1 rounded text-xs mr-2 hover:bg-white shadow-sm transition bg-slate-50">✏️ Edit</button>
                      <button onClick={() => handleDeleteClick(ingredient.id, ingredient.item_name)} className="text-red-600 border border-red-200 px-3 py-1 rounded text-xs hover:bg-red-50 shadow-sm transition bg-white">❌ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {activeTab === 'employees' && (
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-slate-100 border-b-2 border-gray-200">
                <tr><th className="p-4 font-semibold text-gray-600">Name</th><th className="p-4 font-semibold text-gray-600">Role</th><th className="p-4 font-semibold text-gray-600 text-center">Actions</th></tr>
              </thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id} className="border-b border-gray-100 hover:bg-slate-50 transition">
                    <td className="p-4 text-sm text-gray-800 font-bold">{emp.name}</td><td className="p-4 text-sm text-gray-600">{emp.role || '-'}</td>
                    <td className="p-4 text-sm text-center">
                      <button onClick={() => handleEditClick(emp)} className="text-gray-600 border border-gray-300 px-3 py-1 rounded text-xs mr-2 hover:bg-white shadow-sm transition bg-slate-50">✏️ Edit</button>
                      <button onClick={() => handleDeleteClick(emp.id, emp.name)} className="text-red-600 border border-red-200 px-3 py-1 rounded text-xs hover:bg-red-50 shadow-sm transition bg-white">❌ Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* CRUD MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md">
            <h2 className="text-2xl font-bold mb-4 text-gray-800">{editingId ? 'Edit' : 'Add New'} {activeTab === 'ingredients' ? 'Ingredient' : 'Employee'}</h2>
            <form onSubmit={handleSave}>
              <div className="space-y-4">
                {activeTab === 'ingredients' && (
                  <>
                    <div><label className="block text-sm font-bold text-gray-700 mb-1">Item Name</label><input required type="text" value={newItem.item_name} onChange={(e) => setNewItem({...newItem, item_name: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                    <div><label className="block text-sm font-bold text-gray-700 mb-1">Category</label><input required type="text" value={newItem.category} onChange={(e) => setNewItem({...newItem, category: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                    <div className="grid grid-cols-2 gap-4">
                      <div><label className="block text-sm font-bold text-gray-700 mb-1">Shelf Life (Hrs)</label><input required type="number" min="1" value={newItem.shelf_life_hours} onChange={(e) => setNewItem({...newItem, shelf_life_hours: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                      <div><label className="block text-sm font-bold text-gray-700 mb-1">Defrost (Hrs)</label><input type="number" min="0" value={newItem.defrost_life_hours} onChange={(e) => setNewItem({...newItem, defrost_life_hours: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                    </div>
                  </>
                )}
                {activeTab === 'employees' && (
                  <>
                    <div><label className="block text-sm font-bold text-gray-700 mb-1">Employee Name</label><input required type="text" placeholder="e.g., Chef Mike" value={newEmployee.name} onChange={(e) => setNewEmployee({...newEmployee, name: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                    <div><label className="block text-sm font-bold text-gray-700 mb-1">Role / Position</label><input required type="text" placeholder="e.g., Line Cook" value={newEmployee.role} onChange={(e) => setNewEmployee({...newEmployee, role: e.target.value})} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500" /></div>
                  </>
                )}
              </div>
              <div className="mt-8 flex justify-end space-x-3">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 bg-gray-100 rounded font-bold hover:bg-gray-200">Cancel</button>
                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded font-bold shadow hover:bg-blue-700">{editingId ? 'Update' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-sm text-center">
            <div className="w-16 h-16 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-4"><span className="text-red-500 text-3xl">⚠️</span></div>
            <h2 className="text-2xl font-bold mb-2 text-gray-800">Delete {deleteTarget.name}?</h2>
            <p className="text-gray-600 mb-6">Are you sure you want to permanently delete this? This action cannot be undone.</p>
            <div className="flex space-x-3">
              <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-lg hover:bg-gray-200 transition">Cancel</button>
              <button onClick={confirmDelete} className="flex-1 py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition shadow-lg">Yes, Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// --- 3. THE APP ROUTER (Controls which screen shows) ---
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<KitchenView />} />
        <Route path="/admin" element={<AdminView />} />
      </Routes>
    </BrowserRouter>
  )
}