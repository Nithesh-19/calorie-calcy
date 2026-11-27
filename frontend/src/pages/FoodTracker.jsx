import { useState, useEffect } from 'react'
import { useToast } from '../contexts/ToastContext'
import fitnessService from '../services/fitnessService'
import {
  UtensilsCrossed,
  Search,
  Plus,
  Trash2,
  Star,
  Flame,
  Calendar,
  Check,
  Coffee,
  Sun,
  Moon,
  Clock,
  Sparkles
} from 'lucide-react'

const MEAL_CATEGORIES = [
  { id: 'BREAKFAST', label: 'Breakfast', icon: Coffee },
  { id: 'MORNING_SNACK', label: 'Morning Snack', icon: Sun },
  { id: 'LUNCH', label: 'Lunch', icon: UtensilsCrossed },
  { id: 'EVENING_SNACK', label: 'Evening Snack', icon: Sun },
  { id: 'DINNER', label: 'Dinner', icon: Moon },
]

export default function FoodTracker() {
  const { addToast } = useToast()
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [activeCategory, setActiveCategory] = useState('BREAKFAST')
  const [entries, setEntries] = useState([])
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  // Search state
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)

  // Add Custom Food Modal State
  const [modalOpen, setModalOpen] = useState(false)
  const [customFood, setCustomFood] = useState({
    foodName: '',
    quantity: 1,
    unit: 'Serving',
    calories: 200,
    protein: 10,
    carbs: 25,
    fat: 5,
    fiber: 3,
    mealCategory: 'BREAKFAST',
  })

  const loadEntries = async (date) => {
    try {
      setLoading(true)
      const data = await fitnessService.getFoodEntries(date)
      setEntries(data || [])
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to load food entries' })
    } finally {
      setLoading(false)
    }
  }

  const loadFavorites = async () => {
    try {
      const data = await fitnessService.getFavoriteFoods()
      setFavorites(data || [])
    } catch (ignored) {}
  }

  useEffect(() => {
    loadEntries(selectedDate)
    loadFavorites()
  }, [selectedDate])

  const handleSearch = async (q) => {
    setSearchQuery(q)
    if (!q || q.trim().length === 0) {
      setSearchResults([])
      return
    }
    try {
      setSearching(true)
      const results = await fitnessService.searchFoods(q)
      setSearchResults(results || [])
    } catch (ignored) {
    } finally {
      setSearching(false)
    }
  }

  const handleAddFromSearch = async (item) => {
    try {
      await fitnessService.addFoodEntry({
        foodName: item.foodName,
        quantity: 1.0,
        unit: item.unit,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
        fiber: item.fiber,
        mealCategory: activeCategory,
        date: selectedDate,
        manualEntry: false
      })
      addToast({ type: 'success', message: `${item.foodName} added to ${activeCategory.replace('_', ' ')}` })
      setSearchQuery('')
      setSearchResults([])
      await loadEntries(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to add food entry' })
    }
  }

  const handleAddCustom = async (e) => {
    e.preventDefault()
    try {
      await fitnessService.addFoodEntry({
        ...customFood,
        mealCategory: activeCategory,
        date: selectedDate,
        manualEntry: true
      })
      addToast({ type: 'success', message: 'Custom food logged!' })
      setModalOpen(false)
      await loadEntries(selectedDate)
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to add custom food' })
    }
  }

  const handleDelete = async (id) => {
    try {
      await fitnessService.deleteFoodEntry(id)
      addToast({ type: 'success', message: 'Food entry removed' })
      setEntries(entries.filter(e => e.id !== id))
    } catch (err) {
      addToast({ type: 'error', message: 'Failed to delete food entry' })
    }
  }

  const handleToggleFavorite = async (id) => {
    try {
      const updated = await fitnessService.toggleFavoriteFood(id)
      setEntries(entries.map(e => e.id === id ? { ...e, favorite: updated.favorite } : e))
      loadFavorites()
      addToast({ type: 'success', message: updated.favorite ? 'Added to favorites' : 'Removed from favorites' })
    } catch (ignored) {}
  }

  // Filter entries for active tab
  const activeEntries = entries.filter(e => e.mealCategory === activeCategory)

  // Totals for today
  const totalCalories = Math.round(entries.reduce((sum, e) => sum + (e.calories || 0), 0))
  const totalProtein = Math.round(entries.reduce((sum, e) => sum + (e.protein || 0), 0))
  const totalCarbs = Math.round(entries.reduce((sum, e) => sum + (e.carbs || 0), 0))
  const totalFat = Math.round(entries.reduce((sum, e) => sum + (e.fat || 0), 0))

  return (
    <div className="space-y-8 animate-fadeIn">
      
      {/* Top Banner & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-charcoal/40 border border-charcoal-light/60 p-6 rounded-3xl backdrop-blur-md">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center">
            <UtensilsCrossed className="w-7 h-7 text-primary mr-2" />
            Food & Calorie Tracker
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            Search 2,500+ Indian & Global foods or create custom recipes
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-dark/80 px-3 py-2 rounded-xl border border-charcoal">
          <Calendar className="w-4 h-4 text-gray-400" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
          />
        </div>
      </div>

      {/* Daily Nutrition Totals Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div className="p-4 rounded-2xl bg-charcoal/40 border border-primary/40 shadow-lg shadow-primary/10">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total Consumed</p>
          <p className="text-2xl font-black text-primary mt-1">{totalCalories} <span className="text-xs font-normal">kcal</span></p>
        </div>
        <div className="p-4 rounded-2xl bg-charcoal/40 border border-charcoal">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total Protein</p>
          <p className="text-2xl font-black text-blue-400 mt-1">{totalProtein}g</p>
        </div>
        <div className="p-4 rounded-2xl bg-charcoal/40 border border-charcoal">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total Carbs</p>
          <p className="text-2xl font-black text-amber-400 mt-1">{totalCarbs}g</p>
        </div>
        <div className="p-4 rounded-2xl bg-charcoal/40 border border-charcoal">
          <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold">Total Fats</p>
          <p className="text-2xl font-black text-rose-400 mt-1">{totalFat}g</p>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2 custom-scrollbar">
        {MEAL_CATEGORIES.map(cat => {
          const Icon = cat.icon
          const count = entries.filter(e => e.mealCategory === cat.id).length
          const isSelected = activeCategory === cat.id

          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                isSelected
                  ? 'bg-primary text-white shadow-lg shadow-primary/30'
                  : 'bg-charcoal/50 text-gray-400 hover:text-white hover:bg-charcoal border border-charcoal'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{cat.label}</span>
              {count > 0 && (
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${isSelected ? 'bg-white/20 text-white' : 'bg-charcoal-light text-gray-300'}`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Food Search and Action Bar */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Autocomplete Search input */}
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
              <Search className="w-5 h-5" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search foods (e.g. Oatmeal, Roti, Dal, Paneer, Chicken, Idli, Dosa...)"
              className="w-full pl-11 pr-4 py-3 bg-dark border border-charcoal rounded-2xl text-white text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors"
            />
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-3 rounded-2xl bg-charcoal hover:bg-charcoal-light border border-charcoal-light text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-primary" />
            <span>Custom Food</span>
          </button>
        </div>

        {/* Live Search Results Dropdown */}
        {searchResults.length > 0 && (
          <div className="p-2 rounded-2xl bg-dark/95 border border-charcoal shadow-2xl space-y-1 animate-fadeIn max-h-72 overflow-y-auto custom-scrollbar">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider px-3 py-1">
              Select item to add to {activeCategory.replace('_', ' ')}:
            </p>
            {searchResults.map((item, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl hover:bg-charcoal/60 transition-colors flex items-center justify-between group cursor-pointer"
                onClick={() => handleAddFromSearch(item)}
              >
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-primary transition-colors">{item.foodName}</p>
                  <p className="text-[10px] text-gray-400">{item.unit} &bull; <strong className="text-white">{item.calories} kcal</strong> (P:{item.protein}g C:{item.carbs}g F:{item.fat}g)</p>
                </div>
                <button
                  type="button"
                  className="px-2.5 py-1 rounded-lg bg-primary/20 text-primary text-[10px] font-bold group-hover:bg-primary group-hover:text-white transition-colors"
                >
                  + Add
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Logged Foods List for Active Category */}
      <div className="p-6 rounded-3xl bg-charcoal/40 border border-charcoal-light/60 space-y-4">
        <div className="flex items-center justify-between border-b border-charcoal pb-3">
          <h3 className="text-lg font-bold text-white">
            {activeCategory.replace('_', ' ')} Log
          </h3>
          <span className="text-xs text-gray-400 font-medium">
            {activeEntries.length} items logged
          </span>
        </div>

        {activeEntries.length > 0 ? (
          <div className="space-y-2.5">
            {activeEntries.map(entry => (
              <div
                key={entry.id}
                className="p-4 rounded-2xl bg-dark/70 border border-charcoal hover:border-gray-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="text-sm font-bold text-white">{entry.foodName}</p>
                    {entry.manualEntry && (
                      <span className="text-[9px] bg-charcoal text-gray-400 px-1.5 py-0.5 rounded">Custom</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {entry.quantity} {entry.unit} &bull; <strong className="text-primary">{entry.calories} kcal</strong>
                  </p>
                  <p className="text-[10px] text-gray-500 mt-0.5">
                    Protein: {entry.protein}g &bull; Carbs: {entry.carbs}g &bull; Fat: {entry.fat}g
                  </p>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-auto">
                  <button
                    onClick={() => handleToggleFavorite(entry.id)}
                    className={`p-2 rounded-xl transition-colors ${
                      entry.favorite ? 'text-amber-400 bg-amber-500/10' : 'text-gray-500 hover:text-gray-300'
                    }`}
                    title={entry.favorite ? 'Favorited' : 'Add to favorites'}
                  >
                    <Star className="w-4 h-4 fill-current" />
                  </button>
                  <button
                    onClick={() => handleDelete(entry.id)}
                    className="p-2 rounded-xl text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                    title="Delete item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 space-y-2">
            <UtensilsCrossed className="w-10 h-10 text-gray-600 mx-auto" />
            <p className="text-sm font-semibold text-gray-300">No food logged for {activeCategory.replace('_', ' ').toLowerCase()}</p>
            <p className="text-xs text-gray-500">Search above or click "+ Custom Food" to log your meal.</p>
          </div>
        )}
      </div>

      {/* Custom Food Entry Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="max-w-md w-full bg-charcoal border border-charcoal-light rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-charcoal-light pb-4">
              <h3 className="text-lg font-black text-white">Add Custom Food Item</h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddCustom} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Food Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Homemade Paneer Tikka"
                  value={customFood.foodName}
                  onChange={e => setCustomFood({ ...customFood, foodName: e.target.value })}
                  className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Quantity</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={customFood.quantity}
                    onChange={e => setCustomFood({ ...customFood, quantity: parseFloat(e.target.value) || 1 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Unit</label>
                  <input
                    type="text"
                    required
                    placeholder="g / cup / serving"
                    value={customFood.unit}
                    onChange={e => setCustomFood({ ...customFood, unit: e.target.value })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Calories (kcal)</label>
                  <input
                    type="number"
                    required
                    value={customFood.calories}
                    onChange={e => setCustomFood({ ...customFood, calories: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Protein (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={customFood.protein}
                    onChange={e => setCustomFood({ ...customFood, protein: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={customFood.carbs}
                    onChange={e => setCustomFood({ ...customFood, carbs: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1">Fat (g)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={customFood.fat}
                    onChange={e => setCustomFood({ ...customFood, fat: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3.5 py-2 bg-dark border border-charcoal rounded-xl text-white text-xs focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-charcoal flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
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

    </div>
  )
}
