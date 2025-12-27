import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Dispatch() {
  const [packing, setPacking] = useState([])
  const [form, setForm] = useState({
    packing_id: '',
    customer_name: '',
    truck_no: '',
    boxes_to_dispatch: '',
  })

  useEffect(() => {
    loadPacking()
  }, [])

  async function loadPacking() {
    const { data } = await supabase
      .from('packing_boxes')
      .select(`
        id,
        total_boxes,
        production_batches(batch_no)
      `)
      .order('packed_date', { ascending: false })

    setPacking(data || [])
  }

  async function submitDispatch(e) {
    e.preventDefault()

    const pack = packing.find(p => p.id === form.packing_id)
    if (!pack) return

    const boxes = Number(form.boxes_to_dispatch)

    if (boxes <= 0 || boxes > pack.total_boxes) {
      alert('Invalid box quantity')
      return
    }

    // SAVE DISPATCH
    await supabase.from('dispatch_orders').insert({
      customer_name: form.customer_name,
      truck_no: form.truck_no,
      total_boxes: boxes,
    })

    // UPDATE PACKING (REDUCE BOXES)
    await supabase
      .from('packing_boxes')
      .update({
        total_boxes: pack.total_boxes - boxes,
      })
      .eq('id', pack.id)

    alert('Dispatch saved')
    setForm({
      packing_id: '',
      customer_name: '',
      truck_no: '',
      boxes_to_dispatch: '',
    })

    loadPacking()
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen space-y-6">
      <h1 className="text-2xl font-bold">Dispatch & Truck Loading</h1>

      {/* DISPATCH FORM */}
      <form
        onSubmit={submitDispatch}
        className="bg-white p-6 rounded shadow max-w-lg space-y-3"
      >
        <select
          className="w-full border p-2 rounded"
          value={form.packing_id}
          onChange={e =>
            setForm({ ...form, packing_id: e.target.value })
          }
          required
        >
          <option value="">Select Packed Batch</option>
          {packing.map(p => (
            <option key={p.id} value={p.id}>
              Batch {p.production_batches?.batch_no} — {p.total_boxes} boxes
            </option>
          ))}
        </select>

        <input
          className="w-full border p-2 rounded"
          placeholder="Customer Name"
          value={form.customer_name}
          onChange={e =>
            setForm({ ...form, customer_name: e.target.value })
          }
          required
        />

        <input
          className="w-full border p-2 rounded"
          placeholder="Truck Number"
          value={form.truck_no}
          onChange={e =>
            setForm({ ...form, truck_no: e.target.value })
          }
          required
        />

        <input
          type="number"
          className="w-full border p-2 rounded"
          placeholder="Boxes to Dispatch"
          value={form.boxes_to_dispatch}
          onChange={e =>
            setForm({
              ...form,
              boxes_to_dispatch: e.target.value,
            })
          }
          required
        />

        <button className="w-full bg-green-600 text-white py-2 rounded">
          Dispatch Truck
        </button>
      </form>

      {/* AVAILABLE BOXES */}
      <div className="bg-white rounded shadow">
        <table className="w-full">
          <thead className="bg-gray-200">
            <tr>
              <th className="p-2 text-left">Batch</th>
              <th className="p-2 text-right">Available Boxes</th>
            </tr>
          </thead>
          <tbody>
            {packing.map(p => (
              <tr key={p.id} className="border-t">
                <td className="p-2">
                  {p.production_batches?.batch_no}
                </td>
                <td className="p-2 text-right">
                  {p.total_boxes}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
