const LoadingSpinner = ({ fullScreen = false, size = 'md' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }
  const spinner = (
    <div className={`${sizes[size]} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`} />
  )
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-white dark:bg-slate-900 z-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin" />
          <div className="text-center">
            <h2 className="text-xl font-heading font-bold text-gray-800 dark:text-white">AgriTech</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">किसान की ताकत</p>
          </div>
        </div>
      </div>
    )
  }
  return spinner
}

export default LoadingSpinner
