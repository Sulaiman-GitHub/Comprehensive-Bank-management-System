
import React, { useState } from 'react';
import { MOCK_USER, INITIAL_ACCOUNTS, INITIAL_TRANSACTIONS, INITIAL_CARDS, Account, Transaction, Card } from './models';
import { IconDashboard, IconBriefcase, IconTransfer, IconLogOut, IconCreditCard, IconSettings, IconDocument } from './components/Icons';

type View = 'LOGIN' | 'DASHBOARD' | 'ACCOUNTS' | 'TRANSFER' | 'CARDS' | 'LOANS' | 'SETTINGS';

const App: React.FC = () => {
  const [view, setView] = useState<View>('LOGIN');
  const [user, setUser] = useState(MOCK_USER);
  const [accounts, setAccounts] = useState<Account[]>(INITIAL_ACCOUNTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [cards, setCards] = useState<Card[]>(INITIAL_CARDS);

  // --- Actions ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    setView('LOGIN');
  };

  const executeTransfer = (fromId: string, toId: string, amount: number, note: string) => {
    const fromAcc = accounts.find(a => a.id === fromId);
    
    // Simple mock validation logic
    if (!fromAcc) return false;
    if (fromAcc.balance < amount) {
      alert("Transaction Failed: Insufficient Funds");
      return false;
    }

    const newTxn: Transaction = {
      id: `tx-${Date.now()}`,
      date: new Date().toISOString(),
      description: `Transfer to ${toId === 'external' ? 'External' : 'Internal'} - ${note}`,
      amount: amount,
      type: 'DEBIT',
      status: 'COMPLETED',
      accountId: fromId
    };

    setAccounts(prev => prev.map(acc => {
      if (acc.id === fromId) return { ...acc, balance: acc.balance - amount };
      if (acc.id === toId) return { ...acc, balance: acc.balance + amount };
      return acc;
    }));
    
    setTransactions(prev => [newTxn, ...prev]);
    alert("Transaction Successful");
    setView('DASHBOARD');
    return true;
  };

  const toggleCardStatus = (cardId: string) => {
    setCards(prev => prev.map(card => {
      if (card.id === cardId) {
        return { ...card, status: card.status === 'ACTIVE' ? 'FROZEN' : 'ACTIVE' };
      }
      return card;
    }));
  };

  const applyForLoan = (amount: number, reason: string) => {
    // Mock approval logic
    const newLoan: Account = {
      id: `ln-${Date.now()}`,
      accountNumber: `LN-${Math.floor(Math.random() * 10000)}`,
      type: 'LOAN',
      balance: -amount,
      currency: 'USD',
      status: 'ACTIVE',
      name: `Loan: ${reason}`
    };
    
    const depositAcc = accounts.find(a => a.type === 'CHECKING') || accounts[0];
    const newTxn: Transaction = {
      id: `tx-ln-${Date.now()}`,
      date: new Date().toISOString(),
      description: `Loan Disbursement: ${reason}`,
      amount: amount,
      type: 'CREDIT',
      status: 'COMPLETED',
      accountId: depositAcc.id
    };

    setAccounts(prev => [
      ...prev.map(a => a.id === depositAcc.id ? {...a, balance: a.balance + amount} : a),
      newLoan
    ]);
    setTransactions(prev => [newTxn, ...prev]);
    alert(`Loan Application Approved. $${amount} disbursed to ${depositAcc.name}`);
    setView('DASHBOARD');
  };

  // --- Components ---

  const Sidebar = () => (
    <div className="w-64 bg-primary-900 text-white h-screen fixed left-0 top-0 flex flex-col shadow-lg z-10" style={{backgroundColor: 'var(--primary-900)'}}>
      <div className="p-6 border-b border-gray-700">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <span style={{color: 'var(--accent-400)'}}>◈</span> NexusBank
        </h1>
        <p className="text-xs text-gray-400 mt-1">Enterprise Banking</p>
      </div>
      <nav className="flex-1 p-4 overflow-y-auto">
        <button onClick={() => setView('DASHBOARD')} className={`sidebar-link w-full ${view === 'DASHBOARD' ? 'active' : ''}`}>
          <span className="mr-2"><IconDashboard /></span> Dashboard
        </button>
        <button onClick={() => setView('ACCOUNTS')} className={`sidebar-link w-full ${view === 'ACCOUNTS' ? 'active' : ''}`}>
          <span className="mr-2"><IconBriefcase /></span> Accounts
        </button>
        <button onClick={() => setView('TRANSFER')} className={`sidebar-link w-full ${view === 'TRANSFER' ? 'active' : ''}`}>
          <span className="mr-2"><IconTransfer /></span> Transfers
        </button>
        <button onClick={() => setView('CARDS')} className={`sidebar-link w-full ${view === 'CARDS' ? 'active' : ''}`}>
           <span className="mr-2"><IconCreditCard /></span> Cards
        </button>
        <button onClick={() => setView('LOANS')} className={`sidebar-link w-full ${view === 'LOANS' ? 'active' : ''}`}>
           <span className="mr-2"><IconDocument /></span> Loans
        </button>
        <button onClick={() => setView('SETTINGS')} className={`sidebar-link w-full ${view === 'SETTINGS' ? 'active' : ''}`}>
           <span className="mr-2"><IconSettings /></span> Settings
        </button>
      </nav>
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-full bg-accent-600 flex items-center justify-center font-bold">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <div className="text-sm font-medium truncate">{user.name}</div>
            <div className="text-xs text-gray-400 truncate">{user.email}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="btn btn-secondary w-full text-xs">
          <IconLogOut /> <span className="ml-2">Sign Out</span>
        </button>
      </div>
    </div>
  );

  const TopBar = ({ title }: { title: string }) => (
    <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-8 sticky top-0 z-10">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-500">
          Last Login: {new Date(user.lastLogin).toLocaleDateString()}
        </div>
        <button className="p-2 rounded-full hover:bg-gray-100 relative">
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          🔔
        </button>
      </div>
    </header>
  );

  // --- Views ---

  const LoginView = () => (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="card p-8 w-full max-w-md shadow-lg">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">NexusBank Portal</h1>
          <p className="text-gray-500">Secure Enterprise Access</p>
        </div>
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div>
            <label className="label">Corporate ID</label>
            <input type="text" className="input" defaultValue="admin" />
          </div>
          <div>
            <label className="label">Password</label>
            <input type="password" className="input" defaultValue="password" />
          </div>
          <button type="submit" className="btn btn-primary mt-2">
            Secure Login
          </button>
        </form>
        <div className="mt-6 text-center text-xs text-gray-400">
          <p>Protected by 256-bit Encryption.</p>
          <p>Unauthorized access is a criminal offense.</p>
        </div>
      </div>
    </div>
  );

  const DashboardView = () => {
    const totalAssets = accounts.reduce((sum, acc) => acc.type !== 'LOAN' ? sum + acc.balance : sum, 0);
    const totalLiabilities = accounts.reduce((sum, acc) => acc.type === 'LOAN' ? sum + Math.abs(acc.balance) : sum, 0);

    return (
      <div className="p-8">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="stat-label mb-2">Total Liquidity</div>
            <div className="stat-value text-blue-600">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalAssets)}
            </div>
            <div className="text-xs text-green-600 mt-2 flex items-center">
              ▲ 2.4% vs last month
            </div>
          </div>
          <div className="card p-6">
            <div className="stat-label mb-2">Outstanding Loans</div>
            <div className="stat-value text-gray-800">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalLiabilities)}
            </div>
            <div className="text-xs text-gray-500 mt-2">Next payment due: Oct 15</div>
          </div>
          <div className="card p-6">
             <div className="stat-label mb-2">Risk Score</div>
             <div className="stat-value text-green-600">Low (12)</div>
             <div className="text-xs text-gray-500 mt-2">Verified by AI Monitor</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          {/* Main List */}
          <div className="col-span-2">
            <div className="card">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h3 className="font-semibold">Recent Transactions</h3>
                <button className="text-sm text-blue-600 hover:underline">View All</button>
              </div>
              <table className="table">
                <thead>
                  <tr>
                    <th>Description</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 5).map(tx => (
                    <tr key={tx.id}>
                      <td>{tx.description}</td>
                      <td>{new Date(tx.date).toLocaleDateString()}</td>
                      <td className={tx.type === 'CREDIT' ? 'text-green-600 font-medium' : 'text-gray-900'}>
                        {tx.type === 'DEBIT' ? '-' : '+'} 
                        {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(tx.amount)}
                      </td>
                      <td>
                        <span className={`badge ${tx.status === 'COMPLETED' ? 'badge-success' : 'badge-neutral'}`}>
                          {tx.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Quick Transfer Widget */}
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Quick Action</h3>
            <div className="space-y-4">
              <button onClick={() => setView('TRANSFER')} className="btn btn-primary w-full justify-between">
                <span>Wire Transfer</span>
                <span>→</span>
              </button>
              <button onClick={() => setView('LOANS')} className="btn btn-secondary w-full justify-between">
                <span>Apply for Loan</span>
                <span>+</span>
              </button>
              <button onClick={() => setView('CARDS')} className="btn btn-secondary w-full justify-between">
                <span>Manage Cards</span>
                <span>⚙</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const AccountsView = () => (
    <div className="p-8">
      <div className="grid gap-6">
        {accounts.map(acc => (
          <div key={acc.id} className="card p-6 flex justify-between items-center">
             <div>
               <div className="flex items-center gap-3">
                 <h3 className="font-bold text-lg">{acc.name}</h3>
                 <span className="badge badge-neutral">{acc.type}</span>
                 {acc.status === 'ACTIVE' && <span className="badge badge-success">ACTIVE</span>}
               </div>
               <p className="text-gray-500 font-mono mt-1">
                 {acc.accountNumber}
               </p>
             </div>
             <div className="text-right">
               <div className={`text-2xl font-bold ${acc.balance < 0 ? 'text-red-600' : 'text-gray-900'}`}>
                 {new Intl.NumberFormat('en-US', { style: 'currency', currency: acc.currency }).format(acc.balance)}
               </div>
               <p className="text-xs text-gray-400">Available Balance</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  const TransferView = () => {
    const [amount, setAmount] = useState(0);
    const [from, setFrom] = useState(accounts[0].id);
    const [to, setTo] = useState('external');
    const [note, setNote] = useState('');

    return (
      <div className="p-8 flex justify-center">
        <div className="card w-full max-w-2xl">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-bold">Initiate Fund Transfer</h3>
            <p className="text-sm text-gray-500">Secure Wire / Internal Transfer</p>
          </div>
          <form className="p-8 space-y-6" onSubmit={(e) => { e.preventDefault(); executeTransfer(from, to, amount, note); }}>
            
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="label">From Account</label>
                <select className="input" value={from} onChange={e => setFrom(e.target.value)}>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (...{acc.accountNumber.slice(-4)})
                    </option>
                  ))}
                </select>
                <div className="text-xs text-gray-500 mt-1">
                  Balance: {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
                    .format(accounts.find(a => a.id === from)?.balance || 0)}
                </div>
              </div>

              <div>
                <label className="label">To Beneficiary</label>
                <select className="input" value={to} onChange={e => setTo(e.target.value)}>
                   <option value="external">New External Beneficiary</option>
                   {accounts.filter(a => a.id !== from).map(acc => (
                     <option key={acc.id} value={acc.id}>
                       Internal: {acc.name}
                     </option>
                   ))}
                </select>
              </div>
            </div>

            <div>
               <label className="label">Amount (USD)</label>
               <input 
                 type="number" 
                 className="input text-lg font-mono" 
                 placeholder="0.00" 
                 min="0.01" 
                 step="0.01"
                 onChange={e => setAmount(parseFloat(e.target.value))}
               />
            </div>

            <div>
              <label className="label">Reference Note</label>
              <input 
                type="text" 
                className="input" 
                placeholder="e.g. Invoice #2023-001" 
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </div>

            <div className="bg-yellow-50 p-4 rounded text-sm text-yellow-800 border border-yellow-200">
              <strong>Compliance Notice:</strong> Transactions over $10,000 may require additional AML verification.
            </div>

            <div className="flex justify-end gap-4 pt-4">
              <button type="button" onClick={() => setView('DASHBOARD')} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary px-8">Authorize Transfer</button>
            </div>

          </form>
        </div>
      </div>
    );
  };

  const CardsView = () => (
    <div className="p-8">
      <h2 className="text-xl font-bold mb-6">Card Management</h2>
      <div className="grid grid-cols-2 gap-8">
        {cards.map(card => (
          <div key={card.id} className="card overflow-hidden">
            {/* Visual Representation of Card */}
            <div className={`p-6 text-white relative h-48 flex flex-col justify-between ${card.status === 'FROZEN' ? 'bg-gray-400' : 'bg-gradient-to-r from-blue-900 to-blue-700'}`} style={{background: card.status === 'FROZEN' ? '#94a3b8' : 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)'}}>
               <div className="flex justify-between items-start">
                 <span className="font-mono text-sm opacity-80">{card.type}</span>
                 {card.status === 'FROZEN' && <span className="bg-red-500 text-xs px-2 py-1 rounded">FROZEN</span>}
               </div>
               <div className="font-mono text-xl tracking-widest">{card.maskedNumber}</div>
               <div className="flex justify-between items-end">
                 <div>
                   <div className="text-xs opacity-70">Card Holder</div>
                   <div className="font-medium">{card.holder}</div>
                 </div>
                 <div className="text-right">
                   <div className="text-xs opacity-70">Expires</div>
                   <div className="font-medium">{card.expiry}</div>
                 </div>
               </div>
            </div>
            
            {/* Controls */}
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                   <div className="text-sm font-medium">Monthly Limit</div>
                   <div className="text-xs text-gray-500">${card.spent} spent of ${card.limit}</div>
                </div>
                <div className="font-bold text-gray-800">${card.limit}</div>
              </div>
              <div className="w-full bg-gray-200 h-2 rounded-full mb-6">
                 <div className="bg-blue-600 h-2 rounded-full" style={{width: `${(card.spent / card.limit) * 100}%`}}></div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                 <button onClick={() => toggleCardStatus(card.id)} className={`btn ${card.status === 'ACTIVE' ? 'btn-secondary text-red-600 border-red-200 hover:bg-red-50' : 'btn-primary'}`}>
                    {card.status === 'ACTIVE' ? 'Freeze Card' : 'Unfreeze Card'}
                 </button>
                 <button className="btn btn-secondary">View PIN</button>
              </div>
            </div>
          </div>
        ))}
        
        {/* Add New Card Placeholder */}
        <div className="card p-6 border-dashed border-2 flex flex-col items-center justify-center text-gray-400 hover:text-blue-600 hover:border-blue-500 cursor-pointer transition-colors min-h-[300px]">
           <div className="text-4xl mb-2">+</div>
           <div className="font-medium">Issue Virtual Card</div>
        </div>
      </div>
    </div>
  );

  const LoansView = () => {
    const [loanAmount, setLoanAmount] = useState(10000);
    const [reason, setReason] = useState('Expansion Capital');

    return (
      <div className="p-8">
        <h2 className="text-xl font-bold mb-6">Loan Center</h2>
        
        <div className="grid grid-cols-3 gap-6 mb-8">
          <div className="card p-6 col-span-2">
            <h3 className="font-semibold mb-4">Active Loans</h3>
            {accounts.filter(a => a.type === 'LOAN').map(acc => (
              <div key={acc.id} className="border border-gray-100 rounded p-4 mb-4 bg-gray-50">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-bold text-gray-800">{acc.name}</div>
                    <div className="text-xs text-gray-500">#{acc.accountNumber} • 4.5% APR</div>
                  </div>
                  <div className="text-right">
                    <div className="font-bold text-red-700">{new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(acc.balance)}</div>
                    <div className="text-xs text-gray-500">Principal Remaining</div>
                  </div>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                   <div className="bg-green-500 h-2 rounded-full" style={{width: '25%'}}></div>
                </div>
                <div className="text-xs text-right mt-1 text-gray-500">25% Repaid</div>
              </div>
            ))}
          </div>
          
          <div className="card p-6 bg-blue-50 border-blue-100">
             <h3 className="font-bold text-blue-900 mb-2">Pre-Approved Offer</h3>
             <p className="text-sm text-blue-800 mb-4">Based on your cash flow, you qualify for an instant line of credit up to $500,000.</p>
             <button className="btn btn-primary w-full">View Offer</button>
          </div>
        </div>

        <div className="card p-6 max-w-2xl">
           <h3 className="font-semibold mb-4 border-b pb-2">New Loan Application</h3>
           <div className="space-y-4">
             <div>
               <label className="label">Loan Amount (USD)</label>
               <input type="number" className="input" value={loanAmount} onChange={e => setLoanAmount(Number(e.target.value))} />
               <div className="text-xs text-gray-500 mt-1">Est. Monthly Payment: ${Math.round(loanAmount * 0.02)}</div>
             </div>
             <div>
               <label className="label">Purpose</label>
               <select className="input" value={reason} onChange={e => setReason(e.target.value)}>
                 <option>Expansion Capital</option>
                 <option>Equipment Purchase</option>
                 <option>Inventory Stocking</option>
                 <option>Real Estate</option>
               </select>
             </div>
             <button onClick={() => applyForLoan(loanAmount, reason)} className="btn btn-primary w-full">Submit Application</button>
           </div>
        </div>
      </div>
    );
  };

  const SettingsView = () => (
    <div className="p-8 max-w-3xl">
      <h2 className="text-xl font-bold mb-6">System Settings</h2>
      
      <div className="card mb-6">
        <div className="p-4 border-b font-medium">Profile Information</div>
        <div className="p-6 space-y-4">
           <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Full Name</label>
                <input type="text" className="input" value={user.name} onChange={e => setUser({...user, name: e.target.value})} />
              </div>
              <div>
                <label className="label">Email Address</label>
                <input type="email" className="input" value={user.email} onChange={e => setUser({...user, email: e.target.value})} />
              </div>
           </div>
           <div>
              <label className="label">Role</label>
              <input type="text" className="input bg-gray-100" value={user.role} disabled />
           </div>
           <div className="flex justify-end">
             <button className="btn btn-primary">Save Changes</button>
           </div>
        </div>
      </div>

      <div className="card">
        <div className="p-4 border-b font-medium">Security & Compliance</div>
        <div className="p-6 space-y-4">
           <div className="flex items-center justify-between p-3 border rounded bg-gray-50">
              <div>
                <div className="font-medium">Two-Factor Authentication</div>
                <div className="text-xs text-gray-500">Secure your account with SMS/App OTP</div>
              </div>
              <div className="flex items-center gap-2">
                 <span className="badge badge-success">ENABLED</span>
                 <button className="text-blue-600 text-sm font-medium">Configure</button>
              </div>
           </div>
           <div className="flex items-center justify-between p-3 border rounded bg-gray-50">
              <div>
                <div className="font-medium">API Access Keys</div>
                <div className="text-xs text-gray-500">Manage developer keys for ERP integration</div>
              </div>
              <button className="btn btn-secondary text-xs">Manage Keys</button>
           </div>
        </div>
      </div>
    </div>
  );

  // --- Main Render ---

  if (view === 'LOGIN') {
    return <LoginView />;
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      <Sidebar />
      <div className="flex-1 ml-64">
        <TopBar title={view.charAt(0) + view.slice(1).toLowerCase()} />
        <main>
          {view === 'DASHBOARD' && <DashboardView />}
          {view === 'ACCOUNTS' && <AccountsView />}
          {view === 'TRANSFER' && <TransferView />}
          {view === 'CARDS' && <CardsView />}
          {view === 'LOANS' && <LoansView />}
          {view === 'SETTINGS' && <SettingsView />}
        </main>
      </div>
    </div>
  );
};

export default App;
