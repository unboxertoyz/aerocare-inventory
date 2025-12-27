import { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

const emptyForm = {
  id: null,
  name: '',
  category: 'bottle',
  stock: '',
  min_stock: '',
  unit: 'pcs',
}

export default function RawMaterials() {
  const [materials, setMaterials] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadMaterials()
  }, [])

  async function loadMaterials() {
    const { data } = await supabase
      .from('raw_materials')
      .select('*')
      .order('name')
    setMaterials(data || [])
  }

  function openAddForm() {
    setForm(emptyForm)
    setShowForm(true)
  }

  function openEditForm(material) {
    setForm(material)
    setShowForm(true)
  }

  async function saveMaterial(e) {
    e.preventDefault()
    setLoading(true)

    if (form.id) {
      await supabase
        .from('raw_materials')
        .update({
          name: form.name,
          category: form.category,
          stock: Number(form.stock),
          min_stock: Number(form.min_stock),
          unit: form.unit,
        })
        .eq('id', form.id)
    } else {
      await supabase.from('raw_materials').insert({
        name: form.name,
        category: form.category,
        stock: Number(form.stock),
        min_stock: Number(form.min_stock),
        unit: form.unit,
      })
    }

    setShowForm(false)
    setLoading(false)
    loadMaterials()
  }

  async function deleteMaterial(id) {
    if (!confirm('Delete this material?')) return
    await supabase.from('raw_materials').delete().eq('id', id)
    loadMaterials()
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Raw Materials</h1>
        <button
          onClick={openAddForm}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          + Add Material
        </button>
      </div>

      {/* TABLE */}
      <table className="w-full bg-white shadow rounded">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2 text-left">Name</th>
            <th className="p-2">Category</th>
            <th className="p-2 text-right">Stock</th>
            <th className="p-2 text-right">Min</th>
            <th className="p-2">Unit</th>
            <th className="p-2">Status</th>
            <th className="p-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {materials.map(m => (
            <tr key={m.id} className="border-t">
              <td className="p-2">{m.name}</td>
              <td className="p-2 capitalize">{m.category}</td>
              <td className="p-2 text-right">{m.stock}</td>
              <td className="p-2 text-right">{m.min_stock}</td>
              <td className="p-2">{m.unit}</td>
              <td className="p-2 text-center">
                {m.stock <= m.min_stock ? (
                  <span className="px-2 py-1 rounded bg-red-100 text-red-700">
                    LOW
                  </span>
                ) : (
                  <span className="px-2 py-1 rounded bg-green-100 text-green-700">
                    OK
                  </span>
                )}
              </td>
              <td className="p-2 text-center space-x-2">
                <button
                  onClick={() => openEditForm(m)}
                  className="text-blue-600"
                >
                  Edit
                </button>
                <button
                  onClick={() => deleteMaterial(m.id)}
                  className="text-red-600"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MODAL */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
          <form
            onSubmit={saveMaterial}
            className="bg-white p-6 rounded w-96 space-y-3"
          >
            <h2 className="text-lg font-bold">
              {form.id ? 'Edit Material' : 'Add Material'}
            </h2>

            <input
              className="w-full border p-2 rounded"
              placeholder="Material Name"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              required
            />

            <select
              className="w-full border p-2 rounded"
              value={form.category}
              onChange={e => setForm({ ...form, category: e.target.value })}
            >
              <option value="bottle">Bottle</option>
              <option value="liquid">Liquid</option>
              <option value="gas">Gas</option>
              <option value="box">Box</option>
            </select>

            <input
              type="number"
              className="w-full border p-2 rounded"
              placeholder="Stock"
              value={form.stock}
              onChange={e => setForm({ ...form, stock: e.target.value })}
              required
            />

            <input
              type="number"
              className="w-full border p-2 rounded"
              placeholder="Minimum Stock"
              value={form.min_stock}
              onChange={e => setForm({ ...form, min_stock: e.target.value })}
              required
            />

            <input
              className="w-full border p-2 rounded"
              placeholder="Unit (pcs / litre / kg)"
              value={form.unit}
              onChange={e => setForm({ ...form, unit: e.target.value })}
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded"
              >
                {loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
