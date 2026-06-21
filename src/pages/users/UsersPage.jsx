import { useEffect, useState } from 'react'
import api from '../../services/api'

export default function UsersPage() {

  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  const [showModal, setShowModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role_id: 2,
    is_active: true,
  })

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {

      const res = await api.get('/users')

      console.log('USERS =>', res.data)

      setUsers(res.data)

    } catch (err) {

      console.error(err)

    } finally {

      setLoading(false)

    }
  }

  const resetForm = () => {
    setForm({
      name: '',
      email: '',
      password: '',
      role_id: 2,
      is_active: true,
    })

    setEditingUser(null)
  }

  const handleSubmit = async () => {

    try {

      if (editingUser) {

        await api.put(`/users/${editingUser.id}`, {
          name: form.name,
          email: form.email,
          role_id: form.role_id,
          is_active: form.is_active,
        })

      } else {

        await api.post('/users', {
          name: form.name,
          email: form.email,
          password: form.password,
          role_id: form.role_id,
        })

      }

      setShowModal(false)

      resetForm()

      loadUsers()

    } catch (err) {

      console.log(err)

      alert(
        err.response?.data?.message ||
        'Gagal menyimpan user'
      )

    }
  }

  const handleEdit = (user) => {

    setEditingUser(user)

    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role_id: user.role_id,
      is_active: user.is_active,
    })

    setShowModal(true)
  }

  const handleDelete = async (id) => {

    const confirmDelete = window.confirm(
      'Yakin ingin menghapus user ini?'
    )

    if (!confirmDelete) return

    try {

      await api.delete(`/users/${id}`)

      loadUsers()

    } catch (err) {

      console.log(err)

      alert(
        err.response?.data?.message ||
        'Gagal menghapus user'
      )

    }
  }

  return (
    <div className="p-6 text-white">

      <div className="flex justify-between items-center mb-6">

        <div>

          <h1 className="text-3xl font-bold">
            Kelola User
          </h1>

          <p className="text-slate-400">
            Total User : {users.length}
          </p>

        </div>

        <button
          onClick={() => {
            resetForm()
            setShowModal(true)
          }}
          className="bg-cyan-600 hover:bg-cyan-700 px-4 py-2 rounded-lg"
        >
          + Tambah User
        </button>

      </div>

      <div className="bg-slate-900 rounded-xl overflow-hidden">

        <table className="w-full">

          <thead className="bg-slate-800">

            <tr>
              <th className="p-4 text-left">Nama</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Role</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-center">Aksi</th>
            </tr>

          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td
                  colSpan="5"
                  className="p-6 text-center"
                >
                  Loading...
                </td>
              </tr>

            ) : (

              users.map((user) => (

                <tr
                  key={user.id}
                  className="border-t border-slate-700"
                >

                  <td className="p-4">
                    {user.name}
                  </td>

                  <td className="p-4">
                    {user.email}
                  </td>

                  <td className="p-4">
                    {user.role?.display_name}
                  </td>

                  <td className="p-4">

                    {user.is_active ? (
                      <span className="text-green-400">
                        Aktif
                      </span>
                    ) : (
                      <span className="text-red-400">
                        Nonaktif
                      </span>
                    )}

                  </td>

                  <td className="p-4 text-center">

                    <button
                      onClick={() => handleEdit(user)}
                      className="bg-blue-600 px-3 py-1 rounded mr-2"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(user.id)}
                      className="bg-red-600 px-3 py-1 rounded"
                    >
                      Hapus
                    </button>

                  </td>

                </tr>

              ))

            )}

          </tbody>

        </table>

      </div>

      {showModal && (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center">

          <div className="bg-slate-900 p-6 rounded-xl w-[500px]">

            <h2 className="text-xl font-bold mb-4">

              {editingUser
                ? 'Edit User'
                : 'Tambah User'}

            </h2>

            <input
              className="w-full p-3 rounded bg-slate-800 mb-3"
              placeholder="Nama"
              value={form.name}
              onChange={(e) =>
                setForm({
                  ...form,
                  name: e.target.value,
                })
              }
            />

            <input
              className="w-full p-3 rounded bg-slate-800 mb-3"
              placeholder="Email"
              value={form.email}
              onChange={(e) =>
                setForm({
                  ...form,
                  email: e.target.value,
                })
              }
            />

            {!editingUser && (
              <input
                type="password"
                className="w-full p-3 rounded bg-slate-800 mb-3"
                placeholder="Password"
                value={form.password}
                onChange={(e) =>
                  setForm({
                    ...form,
                    password: e.target.value,
                  })
                }
              />
            )}

            <select
              className="w-full p-3 rounded bg-slate-800 mb-3"
              value={form.role_id}
              onChange={(e) =>
                setForm({
                  ...form,
                  role_id: Number(e.target.value),
                })
              }
            >
              <option value={1}>
                Administrator
              </option>

              <option value={2}>
                Staff
              </option>
            </select>

            {editingUser && (

              <label className="flex gap-2 mb-4">

                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      is_active: e.target.checked,
                    })
                  }
                />

                Aktif

              </label>

            )}

            <div className="flex justify-end gap-2">

              <button
                onClick={() => setShowModal(false)}
                className="bg-slate-700 px-4 py-2 rounded"
              >
                Batal
              </button>

              <button
                onClick={handleSubmit}
                className="bg-cyan-600 px-4 py-2 rounded"
              >
                Simpan
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  )
}