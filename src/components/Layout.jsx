import { useState } from 'react'
import Sidebar from './Sidebar'

import Dashboard from '../pages/Dashboard'
import RawMaterials from '../pages/RawMaterials'
import GasTanks from '../pages/GasTanks'
import Production from '../pages/Production'
import Packing from '../pages/Packing'
import Dispatch from '../pages/Dispatch'

export default function Layout({ profile }) {
  const [page, setPage] = useState(
    profile.role === 'admin'
      ? 'dashboard'
      : profile.role === 'production'
      ? 'production'
      : profile.role === 'store'
      ? 'materials'
      : 'dispatch'
  )

  function renderPage() {
    switch (page) {
      case 'dashboard':
        return <Dashboard />
      case 'materials':
        return <RawMaterials />
      case 'gas':
        return <GasTanks />
      case 'production':
        return <Production />
      case 'packing':
        return <Packing />
      case 'dispatch':
        return <Dispatch />
      default:
        return <Dashboard />
    }
  }

  return (
    <div className="flex">
      <Sidebar
        role={profile.role}
        current={page}
        onNavigate={setPage}
      />
      <div className="flex-1">{renderPage()}</div>
    </div>
  )
}
