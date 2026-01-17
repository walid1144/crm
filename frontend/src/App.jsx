
import { useState, useEffect } from 'react';
import { login, fetchTenant, getCurrentUser } from './api';
import Sidebar from './components/Sidebar';
import ContactList from './components/ContactList';
import Payments from './components/Payments';
import TeamList from './components/TeamList';
import Placeholder from './components/Placeholder';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Launchpad from './components/Launchpad';
import ErrorBoundary from './components/ErrorBoundary';
import UserManagement from './components/settings/UserManagement';

import CompanySettings from './components/CompanySettings';
import InventoryDashboard from './components/inventory/InventoryDashboard';
import ProductList from './components/inventory/ProductList';
import WebsiteDashboard from './components/website/WebsiteDashboard';
import PageEditor from './components/website/PageEditor';
import EmployeeList from './components/hr/EmployeeList';
import HRDashboard from './components/hr/HRDashboard';
import POSDashboard from './components/pos/POSDashboard';
import POSInterface from './components/pos/POSInterface';
import ProjectDashboard from './components/projects/ProjectDashboard';
import KanbanBoard from './components/projects/KanbanBoard';
import SalesDashboard from './components/sales/SalesDashboard';
import SalesOrderForm from './components/sales/SalesOrderForm';
import PurchaseModule from './components/purchase/PurchaseModule';
import ReportsDashboard from './components/reports/ReportsDashboard';
import InvoiceList from './components/InvoiceList';
import CRMModule from './components/crm/CRMModule';
import CalendarModule from './components/calendar/CalendarModule';

// Accounting Module
import ChartOfAccounts from './components/accounting/ChartOfAccounts';
import TaxSettings from './components/accounting/TaxSettings';
import JournalEntries from './components/accounting/JournalEntries';
import FinancialReports from './components/accounting/FinancialReports';

function App() {
  const [pageToEdit, setPageToEdit] = useState(null);
  const [activeProject, setActiveProject] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [isCreatingSale, setIsCreatingSale] = useState(false);
  const [isCreatingPurchase, setIsCreatingPurchase] = useState(false);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [activeTab, setActiveTabState] = useState(localStorage.getItem('activeTab') || 'launchpad');
  const [reportParams, setReportParams] = useState(null); // Params for deep linking reports

  // Wrapper to persist activeTab to localStorage
  const setActiveTab = (tab) => {
    setActiveTabState(tab);
    localStorage.setItem('activeTab', tab);
  };
  const [isRegistering, setIsRegistering] = useState(false);
  const [tenant, setTenant] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  // Login State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Fetch Tenant and current user whenever token changes
  useEffect(() => {
    if (token) {
      loadTenant();
      loadCurrentUser();
    }
  }, [token]);

  const loadTenant = async () => {
    try {
      const data = await fetchTenant(token);
      setTenant(data);
    } catch (err) {
      console.error("Failed to load tenant info", err);
      // If token is invalid (DB reset or expired), logout
      handleLogout();
    }
  };

  const loadCurrentUser = async () => {
    try {
      const user = await getCurrentUser(token);
      setCurrentUser(user);
    } catch (err) {
      console.error("Failed to load current user", err);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    console.log('handleLogin called with email:', email, 'password:', password);
    try {
      const data = await login(email, password);
      console.log('Login success:', data);
      setToken(data.access_token);
      localStorage.setItem('token', data.access_token);
      setError('');
    } catch (err) {
      console.error('Login error:', err);
      setError('Login failed. Check credentials.');
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    setActiveTab('launchpad');
    setTenant(null);
  };

  if (!token) {
    if (isRegistering) {
      return (
        <Register
          onLoginClick={() => setIsRegistering(false)}
          onRegisterSuccess={() => {
            alert('Registration successful! Please login.');
            setIsRegistering(false);
          }}
        />
      );
    }
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">OmniBusiness</h1>
            <p className="text-slate-500">Sign in to your dashboard</p>
          </div>
          {error && <p className="text-red-500 mb-4 text-sm text-center bg-red-50 p-2 rounded">{error}</p>}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input
                type="text"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-slate-800 transition-colors"
            >
              Sign In
            </button>
          </form>
          <div className="mt-6 text-center text-sm text-slate-500">
            New here?{' '}
            <button onClick={() => setIsRegistering(true)} className="text-blue-600 font-medium hover:underline">
              Create a Tenant
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={handleLogout} tenant={tenant} currentUser={currentUser} />

      <main className="flex-1 ml-64 p-8">
        <header className="flex justify-between items-center mb-8">
          <h2 className="text-3xl font-bold text-slate-800 capitalize">
            {activeTab.replace('-', ' ')}
          </h2>
        </header>

        {activeTab === 'launchpad' && <Launchpad setActiveTab={setActiveTab} currentUser={currentUser} />}
        {activeTab === 'dashboard' && <Dashboard token={token} />}

        {activeTab === 'sales' && !isCreatingSale && (
          <SalesDashboard token={token} onCreateClick={() => setIsCreatingSale(true)} />
        )}

        {activeTab === 'sales' && isCreatingSale && (
          <SalesOrderForm token={token} onBack={() => setIsCreatingSale(false)} />
        )}

        {activeTab === 'invoices' && <InvoiceList token={token} />}

        {activeTab === 'purchase' && (
          <PurchaseModule token={token} />
        )}

        {/* GHL Modules */}
        {activeTab === 'conversations' && <Placeholder title="Conversations" description="Unified inbox for SMS, Email, Facebook Messenger, and Instagram DM." />}
        {activeTab === 'calendars' && <CalendarModule token={token} currentUser={currentUser} />}
        {activeTab === 'crm' && <CRMModule token={token} />}
        {activeTab === 'automation' && <Placeholder title="Automation" description="Build powerful workflows and email marketing campaigns." />}

        {activeTab === 'inventory' && (
          <div className="space-y-8">
            <InventoryDashboard token={token} />
            <ProductList token={token} />
          </div>
        )}

        {activeTab === 'sites' && (
          <div>
            {!pageToEdit ? (
              <WebsiteDashboard token={token} onEditPage={setPageToEdit} />
            ) : (
              <PageEditor token={token} page={pageToEdit} onBack={() => setPageToEdit(null)} />
            )}
          </div>
        )}
        {activeTab === 'reputation' && <Placeholder title="Reputation" description="Manage Google Reviews and online listings." />}
        {activeTab === 'reporting' && <ReportsDashboard token={token} />}

        {activeTab === 'employees' && <EmployeeList token={token} />}
        {activeTab === 'hr' && <HRDashboard token={token} />}

        {activeTab === 'pos' && !activeSession && (
          <POSDashboard token={token} onOpenSession={setActiveSession} />
        )}

        {/* Full Screen POS Interface */}
        {activeTab === 'pos' && activeSession && (
          <POSInterface token={token} session={activeSession} onCloseSession={() => setActiveSession(null)} />
        )}

        {activeTab === 'projects' && !activeProject && (
          <ProjectDashboard token={token} onSelectProject={setActiveProject} />
        )}

        {activeTab === 'projects' && activeProject && (
          <ErrorBoundary>
            <KanbanBoard token={token} project={activeProject} onBack={() => setActiveProject(null)} />
          </ErrorBoundary>
        )}

        {/* Accounting Module */}
        {activeTab === 'accounting' && <ChartOfAccounts token={token} />}
        {activeTab === 'taxes' && <TaxSettings token={token} />}
        {activeTab === 'journals' && (
          <JournalEntries
            token={token}
            onNavigateReport={(accountId) => {
              setActiveTab('general-ledger');
              setReportParams({ accountId });
            }}
          />
        )}
        {activeTab === 'finance-reports' && <FinancialReports token={token} />}
        {activeTab === 'profit-loss' && <FinancialReports token={token} defaultTab="profit-loss" />}
        {activeTab === 'trial-balance' && <FinancialReports token={token} defaultTab="trial-balance" />}
        {activeTab === 'general-ledger' && (
          <FinancialReports
            token={token}
            defaultTab="general-ledger"
            initialAccountId={reportParams?.accountId}
          />
        )}

        {/* Settings Sub-Routing */}
        {activeTab === 'settings' && (
          <div className="space-y-8">
            <UserManagement token={token} currentUser={currentUser} />
            <CompanySettings token={token} onBrandingUpdate={(updatedTenant) => setTenant(updatedTenant)} />
            <TeamList token={token} />
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
