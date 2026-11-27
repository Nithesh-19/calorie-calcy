import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  TrendingUp,
  Scale,
  Plus,
  Calendar,
  Ruler,
  Clock,
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Camera,
  Image as ImageIcon,
  Trash2,
  X,
  Flame,
  CheckCircle2
} from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts'

export default function Progress() {
  const { addToast } = useToast()
  const [activeTab, setActiveTab] = useState('CHARTS') // 'CHARTS' | 'PHOTOS'
  const [daysRange, setDaysRange] = useState(7)
  const [analytics, setAnalytics] = useState(null)
  const [weightLogs, setWeightLogs] = useState([])
  const [measurementLogs, setMeasurementLogs] = useState([])
  const [photos, setPhotos] = useState([])
  const [loading, setLoading] = useState(true)

  // Weight Log Modal
  const [weightModal, setWeightModal] = useState(false)
  const [weightForm, setWeightForm] = useState({
    weightKg: 73.5,
    bodyFatPercentage: 17.8,
    recordedDate: new Date().toISOString().split('T')[0],
    notes: 'Morning weigh-in fasted'
  })

  // Measurement Modal
  const [measureModal, setMeasureModal] = useState(false)
  const [measureForm, setMeasureForm] = useState({
    chestCm: 102,
    waistCm: 81,
    hipsCm: 96,
    bicepsCm: 37,
    thighsCm: 58,
    recordedDate: new Date().toISOString().split('T')[0],
    notes: 'Bi-weekly tape check'
  })

  // Photo Upload Modal
  const [photoModal, setPhotoModal] = useState(false)
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState('')
  const [photoDate, setPhotoDate] = useState(new Date().toISOString().split('T')[0])
  const [photoTag, setPhotoTag] = useState('PROGRESS')
  const [photoWeight, setPhotoWeight] = useState('')
  const [photoNotes, setPhotoNotes] = useState('')
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  const token = localStorage.getItem('calorie-calcy-token')

  const loadData = async () => {
    try {
      setLoading(true)
      const a = await fitnessService.getAnalytics(daysRange)
      setAnalytics(a)

      const w = await fitnessService.getWeightHistory()
      setWeightLogs(w || [])

      const m = await fitnessService.getMeasurementHistory()
      setMeasurementLogs(m || [])

      const p = await fitnessService.getProgressPhotos()
      setPhotos(p || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load progress analytics' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [daysRange])

  const handleSaveWeight = async (e) => {
    e.preventDefault()
    try {
      await fitnessService.logWeight(weightForm)
      addToast({ type: 'success', message: 'Weight entry recorded!' })
      setWeightModal(false)
      await loadData()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to save weight' })
    }
  }

  const handleSaveMeasurement = async (e) => {
    e.preventDefault()
    try {
      await fitnessService.logMeasurement(measureForm)
      addToast({ type: 'success', message: 'Body measurement recorded!' })
      setMeasureModal(false)
      await loadData()
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to save measurement' })
    }
  }

  const handlePhotoFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setPhotoFile(file)
      const url = URL.createObjectURL(file)
      setPhotoPreview(url)
    }
  }

  const handleUploadPhoto = async (e) => {
    e.preventDefault()
    if (!photoFile) {
      addToast({ type: 'error', message: 'Please select an image file' })
      return
    }

    setUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append('file', photoFile)
      formData.append('photoDate', photoDate)
      formData.append('tag', photoTag)
      if (photoWeight) formData.append('weightKg', photoWeight)
      if (photoNotes) formData.append('notes', photoNotes)

      await fitnessService.uploadProgressPhoto(formData)
      addToast({ type: 'success', message: 'Progress photo saved securely!' })
      setPhotoModal(false)
      setPhotoFile(null)
      setPhotoPreview('')
      setPhotoNotes('')
      setPhotoWeight('')

      const p = await fitnessService.getProgressPhotos()
      setPhotos(p || [])
    } catch (err) {
      addToast({ type: 'error', message: err.message || 'Failed to upload photo' })
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleDeletePhoto = async (id) => {
    if (!window.confirm('Are you sure you want to delete this progress photo?')) return
    try {
      await fitnessService.deleteProgressPhoto(id)
      addToast({ type: 'success', message: 'Photo deleted' })
      setPhotos(photos.filter(p => p.id !== id))
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete photo' })
    }
  }

  // Before & After pair candidates
  const beforePhoto = photos.find(p => p.tag === 'BEFORE') || photos[photos.length - 1]
  const afterPhoto = photos.find(p => p.tag === 'AFTER') || (photos.length > 1 ? photos[0] : null)

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <TrendingUp className="w-7 h-7 text-primary mr-2" />
            Progress Analytics & Body Composition
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Analyze weight evolution, body circumference, and visual physical transformation
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setWeightModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/25 transition-all flex items-center space-x-1"
          >
            <Plus className="w-4 h-4 mr-1" />
            <span>Log Weight</span>
          </button>
          <button
            onClick={() => setMeasureModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-charcoal hover:bg-charcoal-light border border-charcoal text-white font-semibold text-xs transition-colors flex items-center space-x-1"
          >
            <Ruler className="w-4 h-4 mr-1 text-gray-400" />
            <span>Log Tape</span>
          </button>
          <button
            onClick={() => setPhotoModal(true)}
            className="px-4 py-2.5 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-400 font-bold text-xs transition-colors flex items-center space-x-1"
          >
            <Camera className="w-4 h-4 mr-1" />
            <span>Add Photo</span>
          </button>
        </div>
      </div>

      {/* Primary Tab Navigation */}
      <div className="flex items-center space-x-3 border-b border-charcoal/60 pb-3">
        <button
          onClick={() => setActiveTab('CHARTS')}
          className={`px-5 py-2.5 rounded-2xl font-bold text-xs tracking-wide transition-all flex items-center space-x-2 ${
            activeTab === 'CHARTS'
              ? 'bg-primary text-white shadow-lg shadow-primary/25'
              : 'bg-charcoal/40 text-gray-400 hover:text-white border border-charcoal'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Metrics & Charts</span>
        </button>

        <button
          onClick={() => setActiveTab('PHOTOS')}
          className={`px-5 py-2.5 rounded-2xl font-bold text-xs tracking-wide transition-all flex items-center space-x-2 ${
            activeTab === 'PHOTOS'
              ? 'bg-primary text-white shadow-lg shadow-primary/25'
              : 'bg-charcoal/40 text-gray-400 hover:text-white border border-charcoal'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Before & After Photos ({photos.length})</span>
        </button>
      </div>

      {activeTab === 'CHARTS' ? (
        <>
          {/* Date Range Selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">Time Horizon:</span>
            {[7, 30, 90].map(d => (
              <button
                key={d}
                onClick={() => setDaysRange(d)}
                className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  daysRange === d
                    ? 'bg-primary text-white shadow-md shadow-primary/25'
                    : 'bg-charcoal/50 text-gray-400 hover:text-white border border-charcoal'
                }`}
              >
                {d} Days
              </button>
            ))}
          </div>

          {/* Weight Progress Line Chart */}
          <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white">Body Weight Trajectory</h3>
                <p className="text-xs text-gray-400">Target: {analytics?.targetWeight || '--'} kg &bull; Current: {analytics?.currentWeight || '--'} kg</p>
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                Active Trend
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics?.weightTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="date" stroke="#888888" fontSize={11} />
                  <YAxis stroke="#888888" fontSize={11} domain={['dataMin - 2', 'dataMax + 2']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#181818', borderColor: '#333', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="weight" name="Weight (kg)" stroke="#E53935" strokeWidth={3} dot={{ r: 4, fill: '#E53935' }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Calorie Trend vs Burn Chart */}
          <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4 shadow-xl">
            <h3 className="text-lg font-bold text-white">Daily Calorie Balance</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics?.calorieTrend || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                  <XAxis dataKey="date" stroke="#888888" fontSize={11} />
                  <YAxis stroke="#888888" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#181818', borderColor: '#333', borderRadius: '12px' }}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="calories" name="Consumed (kcal)" fill="#E53935" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="burned" name="Burned (kcal)" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weight & Circumference Logs Table */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Weight History Table */}
            <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center">
                <Scale className="w-4 h-4 text-primary mr-2" />
                Weight History Log
              </h3>
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                <table className="w-full text-xs text-left text-gray-300">
                  <thead className="text-[10px] uppercase text-gray-400 border-b border-charcoal bg-charcoal/60 sticky top-0">
                    <tr>
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">Weight</th>
                      <th className="py-2 px-3">Body Fat</th>
                      <th className="py-2 px-3">Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weightLogs.slice(0, 10).map((w) => (
                      <tr key={w.id} className="border-b border-charcoal/50 hover:bg-charcoal/20">
                        <td className="py-2 px-3 font-semibold text-white">{w.recordedDate}</td>
                        <td className="py-2 px-3 text-primary font-bold">{w.weightKg} kg</td>
                        <td className="py-2 px-3">{w.bodyFatPercentage ? `${w.bodyFatPercentage}%` : '--'}</td>
                        <td className="py-2 px-3 text-gray-500 truncate max-w-[120px]">{w.notes || '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Tape Circumference History Table */}
            <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center">
                <Ruler className="w-4 h-4 text-emerald-400 mr-2" />
                Body Circumference History (cm)
              </h3>
              <div className="max-h-60 overflow-y-auto custom-scrollbar">
                <table className="w-full text-xs text-left text-gray-300">
                  <thead className="text-[10px] uppercase text-gray-400 border-b border-charcoal bg-charcoal/60 sticky top-0">
                    <tr>
                      <th className="py-2 px-2">Date</th>
                      <th className="py-2 px-2">Chest</th>
                      <th className="py-2 px-2">Waist</th>
                      <th className="py-2 px-2">Hips</th>
                      <th className="py-2 px-2">Biceps</th>
                    </tr>
                  </thead>
                  <tbody>
                    {measurementLogs.slice(0, 10).map((m) => (
                      <tr key={m.id} className="border-b border-charcoal/50 hover:bg-charcoal/20">
                        <td className="py-2 px-2 font-semibold text-white">{m.recordedDate}</td>
                        <td className="py-2 px-2 text-emerald-400 font-bold">{m.chestCm || '--'}</td>
                        <td className="py-2 px-2 text-emerald-400 font-bold">{m.waistCm || '--'}</td>
                        <td className="py-2 px-2 text-emerald-400 font-bold">{m.hipsCm || '--'}</td>
                        <td className="py-2 px-2 text-emerald-400 font-bold">{m.bicepsCm || '--'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      ) : (
        /* PHOTOS TAB: Before & After Transformation */
        <div className="space-y-8 animate-fadeIn">
          
          {/* Side-by-Side Comparison Card */}
          {beforePhoto && afterPhoto && beforePhoto.id !== afterPhoto.id ? (
            <div className="p-6 sm:p-8 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-6 shadow-xl">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center">
                    <Sparkles className="w-5 h-5 text-amber-400 mr-2" />
                    Transformation Comparison
                  </h3>
                  <p className="text-xs text-gray-400">Side-by-side progression analysis</p>
                </div>
                <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  Before vs. After
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Before */}
                <div className="space-y-3 bg-dark/70 p-4 rounded-2xl border border-charcoal">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-lg">
                      {beforePhoto.tag}
                    </span>
                    <span className="text-xs text-gray-400">{beforePhoto.photoDate}</span>
                  </div>
                  <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-black/60 flex items-center justify-center border border-charcoal/80">
                    <img
                      src={`${beforePhoto.fileUrl}?token=${token}`}
                      alt="Before"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Weight: <strong className="text-white">{beforePhoto.weightKg ? `${beforePhoto.weightKg} kg` : '--'}</strong></span>
                    <span className="text-gray-500 truncate max-w-[180px]">{beforePhoto.notes || ''}</span>
                  </div>
                </div>

                {/* After */}
                <div className="space-y-3 bg-dark/70 p-4 rounded-2xl border border-charcoal">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg">
                      {afterPhoto.tag}
                    </span>
                    <span className="text-xs text-gray-400">{afterPhoto.photoDate}</span>
                  </div>
                  <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-black/60 flex items-center justify-center border border-charcoal/80">
                    <img
                      src={`${afterPhoto.fileUrl}?token=${token}`}
                      alt="After"
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.style.display = 'none' }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Weight: <strong className="text-white">{afterPhoto.weightKg ? `${afterPhoto.weightKg} kg` : '--'}</strong></span>
                    <span className="text-gray-500 truncate max-w-[180px]">{afterPhoto.notes || ''}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* Photo Gallery Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center">
                <ImageIcon className="w-5 h-5 text-rose-400 mr-2" />
                Private Progress Photos ({photos.length})
              </h3>
              <button
                onClick={() => setPhotoModal(true)}
                className="px-3.5 py-1.5 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20 flex items-center space-x-1"
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                <span>Upload Photo</span>
              </button>
            </div>

            {photos.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((p) => (
                  <div key={p.id} className="bg-charcoal/40 border border-charcoal-light/60 rounded-2xl p-3.5 space-y-3 relative group">
                    <div className="aspect-[3/4] w-full rounded-xl overflow-hidden bg-black/50 relative">
                      <img
                        src={`${p.fileUrl}?token=${token}`}
                        alt={p.tag}
                        className="w-full h-full object-cover"
                      />
                      <span className={`absolute top-2 left-2 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                        p.tag === 'BEFORE' ? 'bg-amber-500/90 text-dark' :
                        p.tag === 'AFTER' ? 'bg-emerald-500/90 text-dark' : 'bg-primary/90 text-white'
                      }`}>
                        {p.tag}
                      </span>
                      <button
                        onClick={() => handleDeletePhoto(p.id)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Delete photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 font-semibold">{p.photoDate}</span>
                        {p.weightKg && <span className="text-primary font-bold">{p.weightKg} kg</span>}
                      </div>
                      {p.notes && <p className="text-[11px] text-gray-400 italic line-clamp-2">{p.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center rounded-3xl bg-charcoal/20 border border-charcoal/60 space-y-3">
                <Camera className="w-12 h-12 text-gray-500 mx-auto" />
                <h4 className="text-sm font-bold text-white">No Progress Photos Logged Yet</h4>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Take periodic photos under identical lighting and posture to visually track your body recomposition journey.
                </p>
                <button
                  onClick={() => setPhotoModal(true)}
                  className="px-5 py-2.5 rounded-2xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-lg shadow-primary/25"
                >
                  Upload First Photo
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Weight Modal */}
      {weightModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-charcoal border border-charcoal-light rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center">
              <Scale className="w-5 h-5 text-primary mr-2" />
              Record Body Weight
            </h3>
            <form onSubmit={handleSaveWeight} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Weight (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightForm.weightKg}
                  onChange={e => setWeightForm({ ...weightForm, weightKg: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Body Fat % (Optional)</label>
                <input
                  type="number"
                  step="0.1"
                  value={weightForm.bodyFatPercentage}
                  onChange={e => setWeightForm({ ...weightForm, bodyFatPercentage: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Date</label>
                <input
                  type="date"
                  value={weightForm.recordedDate}
                  onChange={e => setWeightForm({ ...weightForm, recordedDate: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Notes</label>
                <input
                  type="text"
                  value={weightForm.notes}
                  onChange={e => setWeightForm({ ...weightForm, notes: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setWeightModal(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20"
                >
                  Save Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Measurement Modal */}
      {measureModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-charcoal border border-charcoal-light rounded-3xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white flex items-center">
              <Ruler className="w-5 h-5 text-emerald-400 mr-2" />
              Log Tape Circumference (cm)
            </h3>
            <form onSubmit={handleSaveMeasurement} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Chest (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={measureForm.chestCm}
                    onChange={e => setMeasureForm({ ...measureForm, chestCm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Waist (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={measureForm.waistCm}
                    onChange={e => setMeasureForm({ ...measureForm, waistCm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Hips (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={measureForm.hipsCm}
                    onChange={e => setMeasureForm({ ...measureForm, hipsCm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Biceps (cm)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={measureForm.bicepsCm}
                    onChange={e => setMeasureForm({ ...measureForm, bicepsCm: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Thighs (cm)</label>
                <input
                  type="number"
                  step="0.5"
                  value={measureForm.thighsCm}
                  onChange={e => setMeasureForm({ ...measureForm, thighsCm: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setMeasureModal(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20"
                >
                  Save Tape
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Photo Upload Modal */}
      {photoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl relative">
            <button
              onClick={() => setPhotoModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-white flex items-center">
              <Camera className="w-5 h-5 text-rose-400 mr-2" />
              Upload Progress Photo
            </h3>

            <form onSubmit={handleUploadPhoto} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Select Photo File
                </label>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={handlePhotoFileChange}
                  required
                  className="w-full text-xs text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-primary file:text-white hover:file:bg-primary-dark cursor-pointer bg-dark/60 p-2 rounded-xl border border-charcoal"
                />
              </div>

              {photoPreview && (
                <div className="aspect-[3/4] max-h-48 rounded-xl overflow-hidden bg-black/50 mx-auto">
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Tag / Stage
                  </label>
                  <select
                    value={photoTag}
                    onChange={(e) => setPhotoTag(e.target.value)}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  >
                    <option value="BEFORE">Before</option>
                    <option value="PROGRESS">Progress / Check-in</option>
                    <option value="AFTER">After</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={photoDate}
                    onChange={(e) => setPhotoDate(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Weight (kg, optional)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={photoWeight}
                  onChange={(e) => setPhotoWeight(e.target.value)}
                  placeholder="e.g. 74.5"
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">
                  Notes
                </label>
                <input
                  type="text"
                  value={photoNotes}
                  onChange={(e) => setPhotoNotes(e.target.value)}
                  placeholder="e.g. Week 8 front pose fasted"
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setPhotoModal(false)}
                  className="px-4 py-2 rounded-xl bg-charcoal-light hover:bg-charcoal text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={uploadingPhoto}
                  className="px-5 py-2 rounded-xl bg-primary hover:bg-primary-dark text-white font-bold text-xs shadow-md shadow-primary/20 disabled:opacity-50"
                >
                  {uploadingPhoto ? 'Uploading...' : 'Save Photo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  )
}
