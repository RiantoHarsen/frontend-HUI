import { useState, useEffect, useCallback } from 'react'
import { transactionsApi, itemsApi, suppliersApi } from '../../services/api'
import { Modal, PageHeader, TableSkeleton, Pagination, EmptyState, FormField, SearchInput, ConfirmDialog } from '../../components/ui'
import { Plus, TrendingDown, RefreshCw } from 'lucide-react'
import toast from 'react-hot-toast'

function fmtRp(n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID') }
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

const INITIAL_FORM = {
  item_id: '', supplier_id: '', quantity: '', price_per_unit: '',
  transaction_date: new Date().toISOString().split('T')[0],
  invoice_no: '', notes: ''
}

export default function IncomingPage() {
  const [records, setRecords]   = useState([])
  const [meta, setMeta]         = useState(null)
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [page, setPage]         = useState(1)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo]     = useState('')

  const [items, setItems]         = useState([])
  const [suppliers, setSuppliers] = useState([])

  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm]           = useState(INITIAL_FORM)
  const [formErrors, setFormErrors] = useState({})
  const [saving, setSaving]       = useState(false)

  // Selected item info for preview
  const [selectedItem, setSelectedItem] = useState(null)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await transactionsApi.incomingList({
        search, page, per_page: 15,
        date_from: dateFrom, date_to: dateTo,
      })
      setRecords(data.data)
      setMeta(data.meta)
    } catch (_) { toast.error('Gagal memuat data.') }
    setLoading(false)
  }, [search, page, dateFrom, dateTo])

  useEffect(() => { fetchRecords() }, [fetchRecords])

  useEffect(() => {
    itemsApi.list({ per_page: 9999, is_active: true }).then(r => setItems(r.data.data))
    suppliersApi.list({ per_page: 999 }).then(r => setSuppliers(r.data.data))
  }, [])

  const openCreate = () => {
    setForm(INITIAL_FORM)
    setFormErrors({})
    setSelectedItem(null)
    setModalOpen(true)
  }

  const handleItemChange = (itemId) => {
    setForm(p => ({ ...p, item_id: itemId }))
    const item = items.find(i => i.id == itemId)
    setSelectedItem(item || null)
    if (item) setForm(p => ({ ...p, item_id: itemId, price_per_unit: item.price || '' }))
  }

  const handleSave = async () => {
    setSaving(true)
    setFormErrors({})
    try {
      await transactionsApi.incomingCreate(form)
      toast.success('Barang masuk berhasil dicatat.')
      setModalOpen(false)
      fetchRecords()
    } catch (err) {
      if (err.response?.status === 422) setFormErrors(err.response.data.errors || {})
      else toast.error(err.response?.data?.message || 'Gagal menyimpan.')
    }
    setSaving(false)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Barang Masuk"
        subtitle="Catat penerimaan barang ke gudang Hydromart Dadap"
        actions={
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Catat Barang Masuk
          </button>
        }
      />

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[200px]">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1) }} placeholder="Cari nama atau kode barang..." />
          </div>
          <div className="flex items-center gap-2">
            <input type="date" className="input w-36 text-sm" value={dateFrom}
              onChange={e => { setDateFrom(e.target.value); setPage(1) }} />
            <span className="text-slate-400 text-sm">s/d</span>
            <input type="date" className="input w-36 text-sm" value={dateTo}
              onChange={e => { setDateTo(e.target.value); setPage(1) }} />
          </div>
          <button onClick={fetchRecords} className="btn-ghost p-2.5 rounded-xl"><RefreshCw size={16} /></button>
        </div>
      </div>

      {/* Table */}
      {loading ? <TableSkeleton cols={7} rows={10} /> : (
        <div className="card overflow-hidden">
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>No. Referensi</th>
                  <th>Tanggal</th>
                  <th>Barang</th>
                  <th>Supplier</th>
                  <th>Jumlah</th>
                  <th>Harga/Unit</th>
                  <th>Total Nilai</th>
                  <th>Pencatat</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={8}>
                    <EmptyState icon={TrendingDown} title="Belum ada data barang masuk"
                      description="Catat penerimaan barang pertama Anda."
                      action={<button onClick={openCreate} className="btn-primary btn-sm"><Plus size={14} /> Catat Sekarang</button>} />
                  </td></tr>
                ) : records.map(r => (
                  <tr key={r.id}>
                    <td><span className="font-mono text-xs badge-green">{r.reference_no}</span></td>
                    <td className="text-xs">{fmtDate(r.transaction_date)}</td>
                    <td>
                      <p className="font-medium text-sm">{r.item?.name}</p>
                      <p className="text-xs text-slate-400 font-mono">{r.item?.code}</p>
                    </td>
                    <td className="text-xs text-slate-500">{r.supplier?.name || '—'}</td>
                    <td>
                      <span className="font-semibold text-emerald-600">+{r.quantity}</span>
                      <span className="text-xs text-slate-400 ml-1">{r.item?.unit}</span>
                    </td>
                    <td className="text-xs">{fmtRp(r.price_per_unit)}</td>
                    <td className="text-xs font-semibold">{fmtRp(r.total_value)}</td>
                    <td className="text-xs text-slate-500">{r.user?.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 pb-4">
            <Pagination meta={meta} onPageChange={setPage} />
          </div>
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Catat Barang Masuk"
        size="md"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="btn-secondary">Batal</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Barang" required error={formErrors?.item_id?.[0]}>
            <select className="select" value={form.item_id} onChange={e => handleItemChange(e.target.value)}>
              <option value="">Pilih barang...</option>
              {items.map(i => (
                <option key={i.id} value={i.id}>{i.name} ({i.code})</option>
              ))}
            </select>
          </FormField>

          {selectedItem && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-sm border border-emerald-100 dark:border-emerald-800">
              <p className="text-slate-500">Stok saat ini: <span className="font-bold text-slate-800 dark:text-white">{selectedItem.stock} {selectedItem.unit}</span></p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Supplier" error={formErrors?.supplier_id?.[0]}>
              <select className="select" value={form.supplier_id} onChange={e => setForm(p => ({ ...p, supplier_id: e.target.value }))}>
                <option value="">Tanpa supplier</option>
                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </FormField>
            <FormField label="Tanggal" required error={formErrors?.transaction_date?.[0]}>
              <input type="date" className="input" value={form.transaction_date}
                onChange={e => setForm(p => ({ ...p, transaction_date: e.target.value }))} />
            </FormField>
            <FormField label="Jumlah" required error={formErrors?.quantity?.[0]}>
              <input type="number" min="0.01" step="0.01" className="input" value={form.quantity}
                onChange={e => setForm(p => ({ ...p, quantity: e.target.value }))} placeholder="0" />
            </FormField>
            <FormField label="Harga/Unit (Rp)" error={formErrors?.price_per_unit?.[0]}>
              <input type="number" min="0" className="input" value={form.price_per_unit}
                onChange={e => setForm(p => ({ ...p, price_per_unit: e.target.value }))} placeholder="0" />
            </FormField>
          </div>
          <FormField label="No. Invoice" error={formErrors?.invoice_no?.[0]}>
            <input className="input" value={form.invoice_no}
              onChange={e => setForm(p => ({ ...p, invoice_no: e.target.value }))} placeholder="Opsional" />
          </FormField>
          <FormField label="Catatan" error={formErrors?.notes?.[0]}>
            <textarea rows={2} className="textarea" value={form.notes}
              onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="Catatan tambahan..." />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
