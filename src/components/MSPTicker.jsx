import { useEffect, useRef } from 'react'
import { FiTrendingUp, FiTrendingDown } from 'react-icons/fi'

const MSP_DATA = [
  { crop: 'Wheat (गेहूं)', price: '₹2,275/Q', change: +2.3, unit: 'quintal' },
  { crop: 'Rice (धान)', price: '₹2,183/Q', change: -0.5, unit: 'quintal' },
  { crop: 'Maize (मक्का)', price: '₹2,090/Q', change: +1.2, unit: 'quintal' },
  { crop: 'Soybean (सोयाबीन)', price: '₹4,600/Q', change: +3.1, unit: 'quintal' },
  { crop: 'Cotton (कपास)', price: '₹7,521/Q', change: -1.8, unit: 'quintal' },
  { crop: 'Sugarcane (गन्ना)', price: '₹315/Q', change: 0, unit: 'quintal' },
  { crop: 'Mustard (सरसों)', price: '₹5,650/Q', change: +2.7, unit: 'quintal' },
  { crop: 'Gram (चना)', price: '₹5,440/Q', change: -0.9, unit: 'quintal' },
  { crop: 'Groundnut (मूंगफली)', price: '₹6,783/Q', change: +1.5, unit: 'quintal' },
  { crop: 'Sunflower (सूरजमुखी)', price: '₹6,760/Q', change: +0.8, unit: 'quintal' }
]

const MSPTicker = () => {
  return (
    <div className="bg-primary-700 dark:bg-primary-900 text-white py-2 overflow-hidden">
      <div className="flex items-center gap-4">
        <span className="flex-shrink-0 px-4 bg-primary-600 dark:bg-primary-800 py-1 text-xs font-bold uppercase tracking-widest">
          📊 Live MSP
        </span>
        <div className="ticker-wrap flex-1">
          <div className="ticker-content">
            {[...MSP_DATA, ...MSP_DATA].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-2 mr-8 text-sm">
                <span className="font-semibold">{item.crop}</span>
                <span className="text-primary-200">{item.price}</span>
                <span className={`flex items-center gap-0.5 text-xs font-bold ${item.change > 0 ? 'text-green-300' : item.change < 0 ? 'text-red-300' : 'text-gray-300'}`}>
                  {item.change > 0 ? <FiTrendingUp /> : item.change < 0 ? <FiTrendingDown /> : '—'}
                  {item.change !== 0 && `${Math.abs(item.change)}%`}
                </span>
                <span className="text-primary-400 mx-2">•</span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MSPTicker
