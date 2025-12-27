import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Packing() {
  const [batches, setBatches] = useState([])
  const [records, setRecords] = useState([])
  const [form, setForm] = useState({
    batch_id: '',
    bottles_per_box: '',
  })

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
  // 1️⃣ Load production batches
  const { data: batches } = await supabase
    .from('production_batches')
    .select('id, batch_no')

  // 2️⃣ Load packing boxes
  const { data: packs } = await supabase
    .from('packing_boxes')
    .select('id, batch_id, bottles_per_box, total_boxes, packed_date')
    .order('packed_date', { ascending: false })

  // 3️⃣ Join manually (RELIABLE)
  const joined = (packs || []).map(p => ({
    ...p,
    batch_no:
      batches?.find(b => b.id === p.batch_id)?.batch_no || '—',
  }))

  setBatches(batches || [])
  setRecords(joined)
}


  async function savePacking(e) {
    e.preventDefault()

    const batch = batches.find(b => b.id === form.batch_id)
    if (!batch) return

    const bottlesPerBox = Number(form.bottles_per_box)
    const totalBoxes = Math.floor(
      batch.bottles_produced / bottlesPerBox
    )

    if (totalBoxes <= 0) {
      alert('Invalid bottles per box')
      return
    }

   const { error } = await supabase
  .from('packing_boxes')
  .insert({
    batch_id: batch.id,
    bottles_per_box: bottlesPerBox,
    total_boxes: totalBoxes,
  })

if (error) {
  console.error(error)
  alert(error.message)
  return
}

    alert('Packing saved')
    setForm({ batch_id: '', bottles_per_box: '' })
    loadData()
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen space-y-6">
      <h1 className="text-2xl font-bold">Packing & Boxing</h1>

      {/* PACKING FORM */}
      <form
        onSubmit={savePacking}
        className="bg-white p-6 rounded shadow max-w-lg space-y-3"
      >
        <select
          className="w-full border p-2 rounded"
          value={form.batch_id}
          onChange={e =>
            setForm({ ...form, batch_id: e.target.value })
          }
          required
        >
          <option value="">Select Production Batch</option>
          {batches.map(b => (
            <option key={b.id} value={b.id}>
              {b.batch_no} — {b.bottles_produced} bottles
            </option>
          ))}
        </select>

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Bottles per Box"
          value={form.bottles_per_box}
          onChange={e =>
            setForm({ ...form, bottles_per_box: e.target.value })
          }
          required
        />

        <button className="w-full bg-blue-600 text-white py-2 rounded">
          Save Packing
        </button>
      </form>

      {/* PACKING RECORDS */}
      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 text-left">Batch</th>
              <th className="p-2 text-right">Bottles / Box</th>
              <th className="p-2 text-right">Total Boxes</th>
              <th className="p-2">Packed Date</th>
            </tr>
          </thead>
          <tbody>
            {records.map(r => (
              <tr key={r.id} className="border-t">
                <td className="p-2">
                  {r.production_batches?.batch_no}
                </td>
                <td className="p-2 text-right">
                  {r.bottles_per_box}
                </td>
                <td className="p-2 text-right">
                  {r.total_boxes}
                </td>
                <td className="p-2 text-center">
                  {r.packed_date}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
