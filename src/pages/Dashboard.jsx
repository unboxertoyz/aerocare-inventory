import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts'

export default function Dashboard() {
  const [materials, setMaterials] = useState([])
  const [tanks, setTanks] = useState([])
  const [batches, setBatches] = useState([])

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    const { data: raw } = await supabase
      .from('raw_materials')
      .select('*')

    const { data: gas } = await supabase
      .from('gas_tanks')
      .select('*')

    const { data: prod } = await supabase
      .from('production_batches')
      .select('production_date, bottles_produced')

    setMaterials(raw || [])
    setTanks(gas || [])
    setBatches(prod || [])
  }

  const lowStockCount = materials.filter(
    m => m.stock <= m.min_stock
  ).length

  return (
    <div className="p-6 bg-gray-100 min-h-screen space-y-6">
      <h1 className="text-2xl font-bold">AeroCare Dashboard</h1>

      {/* KPI CARDS */}
      <div className="grid grid-cols-4 gap-4">
        <Card title="Raw Materials" value={materials.length} />
        <Card title="Low Stock Alerts" value={lowStockCount} />
        <Card title="Gas Tanks" value={tanks.length} />
        <Card
          title="Total Production"
          value={batches.reduce(
            (sum, b) => sum + (b.bottles_produced || 0),
            0
          )}
        />
      </div>

      {/* GAS LEVELS */}
      <div className="bg-white p-4 rounded shadow">
        <h2 className="font-bold mb-2">Gas Levels</h2>

        {tanks.map(t => {
          const percent = Math.round(
            (t.current_level / t.capacity) * 100
          )

          return (
            <div key={t.id} className="mb-3">
              <div className="flex justify-between text-sm">
                <span>{t.gas_type}</span>
                <span>{percent}%</span>
              </div>
              <div className="w-full bg-gray-200 h-3 rounded">
                <div
                  className={`h-3 rounded ${
                    percent < 25
                      ? 'bg-red-500'
                      : percent < 50
                      ? 'bg-yellow-500'
                      : 'bg-green-500'
                  }`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-2 gap-4">
        {/* Production Trend */}
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-bold mb-2">Production Trend</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={batches}>
              <XAxis dataKey="production_date" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="bottles_produced"
                stroke="#16a34a"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Low Stock Bar */}
        <div className="bg-white p-4 rounded shadow">
          <h2 className="font-bold mb-2">Low Stock Materials</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart
              data={materials.filter(
                m => m.stock <= m.min_stock
              )}
            >
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="stock" fill="#dc2626" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

const Card = ({ title, value }) => (
  <div className="bg-white p-4 rounded shadow">
    <p className="text-gray-500">{title}</p>
    <h2 className="text-xl font-bold">{value}</h2>
  </div>
)
