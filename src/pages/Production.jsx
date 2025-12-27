import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Production() {
  const [materials, setMaterials] = useState([])
  const [tanks, setTanks] = useState([])
  const [form, setForm] = useState({
    batch_no: '',
    bottle_material_id: '',
    liquid_material_id: '',
    gas_tank_id: '',
    bottles_used: '',
    liquid_used: '',
    gas_used: '',
    bottles_produced: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { data: raw } = await supabase
      .from('raw_materials')
      .select('*')

    const { data: gas } = await supabase
      .from('gas_tanks')
      .select('*')

    setMaterials(raw || [])
    setTanks(gas || [])
  }

  async function submitBatch(e) {
    e.preventDefault()

    const bottle = materials.find(m => m.id === form.bottle_material_id)
    const liquid = materials.find(m => m.id === form.liquid_material_id)
    const tank = tanks.find(t => t.id === form.gas_tank_id)

    if (
      bottle.stock < form.bottles_used ||
      liquid.stock < form.liquid_used ||
      tank.current_level < form.gas_used
    ) {
      alert('Not enough stock or gas')
      return
    }

    // INSERT BATCH
   const { data, error } = await supabase
  .from('production_batches')
  .insert({
    batch_no: form.batch_no,
    bottle_material_id: form.bottle_material_id,
    liquid_material_id: form.liquid_material_id,
    gas_tank_id: form.gas_tank_id,
    bottles_used: Number(form.bottles_used),
    liquid_used: Number(form.liquid_used),
    gas_used: Number(form.gas_used),
    bottles_produced: Number(form.bottles_produced),
  })

if (error) {
  console.error(error)
  alert(error.message)
  return
}

alert('Production batch saved')


    // DEDUCT STOCK
    await supabase
      .from('raw_materials')
      .update({ stock: bottle.stock - Number(form.bottles_used) })
      .eq('id', bottle.id)

    await supabase
      .from('raw_materials')
      .update({ stock: liquid.stock - Number(form.liquid_used) })
      .eq('id', liquid.id)

    await supabase
      .from('gas_tanks')
      .update({ current_level: tank.current_level - Number(form.gas_used) })
      .eq('id', tank.id)

    alert('Production batch saved')
    setForm({
      batch_no: '',
      bottle_material_id: '',
      liquid_material_id: '',
      gas_tank_id: '',
      bottles_used: '',
      liquid_used: '',
      gas_used: '',
      bottles_produced: '',
    })

    loadData()
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-bold mb-4">Production Batch</h1>

      <form
        onSubmit={submitBatch}
        className="bg-white p-6 rounded shadow w-full max-w-xl space-y-3"
      >
        <input
          className="w-full border p-2 rounded"
          placeholder="Batch Number"
          value={form.batch_no}
          onChange={e => setForm({ ...form, batch_no: e.target.value })}
          required
        />

        <select
          className="w-full border p-2 rounded"
          value={form.bottle_material_id}
          onChange={e =>
            setForm({ ...form, bottle_material_id: e.target.value })
          }
          required
        >
          <option value="">Select Bottle</option>
          {materials
            .filter(m => m.category === 'bottle')
            .map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.stock} pcs)
              </option>
            ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={form.liquid_material_id}
          onChange={e =>
            setForm({ ...form, liquid_material_id: e.target.value })
          }
          required
        >
          <option value="">Select Perfume Liquid</option>
          {materials
            .filter(m => m.category === 'liquid')
            .map(m => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.stock} litres)
              </option>
            ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={form.gas_tank_id}
          onChange={e =>
            setForm({ ...form, gas_tank_id: e.target.value })
          }
          required
        >
          <option value="">Select Gas Tank</option>
          {tanks.map(t => (
            <option key={t.id} value={t.id}>
              {t.gas_type} ({t.current_level} kg)
            </option>
          ))}
        </select>

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Bottles Used"
          value={form.bottles_used}
          onChange={e =>
            setForm({ ...form, bottles_used: e.target.value })
          }
          required
        />

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Liquid Used (litres)"
          value={form.liquid_used}
          onChange={e =>
            setForm({ ...form, liquid_used: e.target.value })
          }
          required
        />

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Gas Used (kg)"
          value={form.gas_used}
          onChange={e =>
            setForm({ ...form, gas_used: e.target.value })
          }
          required
        />

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Bottles Produced"
          value={form.bottles_produced}
          onChange={e =>
            setForm({ ...form, bottles_produced: e.target.value })
          }
          required
        />

        <button className="bg-green-600 text-white px-4 py-2 rounded w-full">
          Save Production Batch
        </button>
      </form>
    </div>
  )
}
