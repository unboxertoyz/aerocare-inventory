import { supabase } from '../supabaseClient'

export default function Sidebar({ role, current, onNavigate }) {
  const menu = [
    { key: 'dashboard', label: 'Dashboard', roles: ['admin'] },
    { key: 'materials', label: 'Raw Materials', roles: ['admin', 'store'] },
    { key: 'gas', label: 'Gas Tanks', roles: ['admin', 'production'] },
    { key: 'production', label: 'Production', roles: ['admin', 'production'] },
    { key: 'packing', label: 'Packing', roles: ['admin', 'store'] },
    { key: 'dispatch', label: 'Dispatch', roles: ['admin', 'dispatch'] },
  ]

  return (
    <div className="w-60 bg-gray-900 text-white min-h-screen flex flex-col">
      <div className="p-4 font-bold text-lg border-b border-gray-700">
        AeroCare ERP
      </div>

      <nav className="flex-1 p-2 space-y-1">
        {menu
          .filter(m => m.roles.includes(role))
          .map(m => (
            <button
              key={m.key}
              onClick={() => onNavigate(m.key)}
              className={`w-full text-left px-3 py-2 rounded ${
                current === m.key
                  ? 'bg-blue-600'
                  : 'hover:bg-gray-700'
              }`}
            >
              {m.label}
            </button>
          ))}
      </nav>

      <button
        onClick={async () => {
          await supabase.auth.signOut()
          location.reload()
        }}
        className="m-3 px-3 py-2 rounded bg-red-600 hover:bg-red-700"
      >
        Logout
      </button>
    </div>
  )
}
