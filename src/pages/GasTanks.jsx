import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const emptyTank = {
  id: null,
  gas_type: '',
  capacity: '',
  current_level: '',
}

export default function GasTanks() {
  const [tanks, setTanks] = useState([])
  const [form, setForm] = useState(emptyTank)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadTanks()
  }, [])

  async function loadTanks() {
    const { data } = await supabase
      .from('gas_tanks')
      .select('*')
      .order('gas_type')
    setTanks(data || [])
  }

  function openAdd() {
    setForm(emptyTank)
    setShowForm(true)
  }

  function openEdit(tank) {
    setForm(tank)
    setShowForm(true)
  }

  async function saveTank(e) {
    e.preventDefault()

    if (form.id) {
      await supabase
        .from('gas_tanks')
        .update({
          gas_type: form.gas_type,
          capacity: Number(form.capacity),
          current_level: Number(form.current_level),
          last_updated: new Date(),
        })
        .eq('id', form.id)
    } else {
      await supabase.from('gas_tanks').insert({
        gas_type: form.gas_type,
        capacity: Number(form.capacity),
        current_level: Number(form.current_level),
      })
    }

    setShowForm(false)
    loadTanks()
  }

  async function refillGas(tank) {
    const amount = prompt('Enter refill amount (kg):')
    if (!amount) return

    const newLevel = Math.min(
      Number(tank.capacity),
      Number(tank.current_level) + Number(amount)
    )

    await supabase
      .from('gas_tanks')
      .update({
        current_level: newLevel,
        last_updated: new Date(),
      })
      .eq('id', tank.id)

    loadTanks()
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Gas Tank Management</h1>
        <button
          onClick={openAdd}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Gas Tank
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {tanks.map(t => {
          const percent = Math.round(
            (t.current_level / t.capacity) * 100
          )

          return (
            <div key={t.id} className="bg-white p-4 rounded shadow">
              <h2 className="font-bold text-lg">{t.gas_type}</h2>

              <p className="text-sm text-gray-500">
                {t.current_level} / {t.capacity} kg
              </p>

              {/* LEVEL BAR */}
              <div className="w-full bg-gray-200 h-3 rounded mt-2">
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

              <p className="text-sm mt-1">{percent}% remaining</p>

              <div className="flex gap-2 mt-3">
                <button
                  onClick={() => openEdit(t)}
                  className="text-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => refillGas(t)}
                  className="text-green-600"
                >
                  Refill
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <form
            onSubmit={saveTank}
            className="bg-white p-6 rounded w-96 space-y-3"
          >
            <h2 className="text-lg font-bold">
              {form.id ? 'Edit Gas Tank' : 'Add Gas Tank'}
            </h2>

            <input
              className="w-full border p-2 rounded"
              placeholder="Gas Type (LPG / CO2)"
              value={form.gas_type}
              onChange={e =>
                setForm({ ...form, gas_type: e.target.value })
              }
              required
            />

            <input
              type="number"
              className="w-full border p-2 rounded"
              placeholder="Capacity (kg)"
              value={form.capacity}
              onChange={e =>
                setForm({ ...form, capacity: e.target.value })
              }
              required
            />

            <input
              type="number"
              className="w-full border p-2 rounded"
              placeholder="Current Level (kg)"
              value={form.current_level}
              onChange={e =>
                setForm({ ...form, current_level: e.target.value })
              }
              required
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="border px-4 py-2 rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded"
              >
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
