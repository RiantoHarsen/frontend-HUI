import { useEffect, useState } from 'react'
import { dashboardApi } from '../../services/api'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'

export default function StaffDashboardPage() {
  const [data, setData] = useState(null)

  useEffect(() => {
    dashboardApi.get().then(r => setData(r.data))
  }, [])

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-white">
        Dashboard Staff
      </h1>

      {/* CARD STAFF */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-4">
          <h3>Masuk Hari Ini</h3>
          <p className="text-3xl font-bold">
            {data?.stats?.in_today || 0}
          </p>
        </div>

        <div className="card p-4">
          <h3>Keluar Hari Ini</h3>
          <p className="text-3xl font-bold">
            {data?.stats?.out_today || 0}
          </p>
        </div>

        <div className="card p-4">
          <h3>Total Transaksi</h3>
          <p className="text-3xl font-bold">
            {(data?.stats?.in_today || 0) +
             (data?.stats?.out_today || 0)}
          </p>
        </div>
      </div>

      {/* GRAFIK */}
      <div className="card p-6">
        <h3 className="font-semibold mb-4">
          Pergerakan Stok
        </h3>

        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data?.chart_data || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />

            <Area
              type="monotone"
              dataKey="incoming"
              name="Masuk"
              stroke="#0abfbc"
              fill="#0abfbc"
            />

            <Area
              type="monotone"
              dataKey="outgoing"
              name="Keluar"
              stroke="#f59e0b"
              fill="#f59e0b"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}