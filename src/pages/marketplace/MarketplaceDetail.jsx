import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getMarketplaceProduct } from '../../services/sellerService'
import Navbar from '../../components/Navbar'
import { ArrowLeft, Store, MapPin, Phone, Package, Tag, AlertTriangle, CheckCircle } from 'lucide-react'
import toast from 'react-hot-toast'

const MarketplaceDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)

  useEffect(() => {
    getMarketplaceProduct(id)
      .then(r => setProduct(r.data.data.product))
      .catch(() => { toast.error('Product not found'); navigate('/marketplace') })
      .finally(() => setLoading(false))
  }, [id, navigate])

  if (loading) return (
    <div className="mkt-page"><Navbar />
      <div className="mkt-container mkt-loading">Loading product...</div>
    </div>
  )
  if (!product) return null

  const discountedPrice = product.discount > 0
    ? product.price * (1 - product.discount / 100)
    : null

  return (
    <div className="mkt-page">
      <Navbar />
      <div className="mkt-detail-container">
        <button className="seller-back-btn" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} /> Back to Marketplace
        </button>

        <div className="mkt-detail-grid">
          {/* Images */}
          <div className="mkt-detail-images">
            <div className="mkt-detail-main-img">
              {product.images?.[activeImg]?.url
                ? <img src={product.images[activeImg].url} alt={product.name} />
                : <div className="mkt-img-placeholder" style={{ height: 360 }}><Package size={60} /></div>
              }
              {product.discount > 0 && <span className="mkt-detail-discount">{product.discount}% OFF</span>}
            </div>
            {product.images?.length > 1 && (
              <div className="mkt-detail-thumbs">
                {product.images.map((img, i) => (
                  <div
                    key={i}
                    className={`mkt-thumb${activeImg === i ? ' active' : ''}`}
                    onClick={() => setActiveImg(i)}
                  >
                    <img src={img.url} alt={`${product.name} ${i + 1}`} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="mkt-detail-info">
            <div className="mkt-detail-category"><Tag size={13} /> {product.category}</div>
            <h1>{product.name}</h1>
            {product.brand && <p className="mkt-detail-brand">by {product.brand}</p>}

            <div className="mkt-detail-price-row">
              {discountedPrice ? (
                <>
                  <span className="mkt-detail-price">₹{discountedPrice.toFixed(2)}</span>
                  <span className="mkt-detail-original-price">₹{product.price}</span>
                  <span className="mkt-detail-savings">Save {product.discount}%</span>
                </>
              ) : (
                <span className="mkt-detail-price">₹{product.price.toLocaleString('en-IN')}</span>
              )}
              <span className="mkt-detail-unit">per {product.unit || 'kg'}</span>
            </div>

            {/* Stock */}
            <div className={`mkt-detail-stock ${product.stock === 0 ? 'mkt-detail-stock--out' : product.stock <= 10 ? 'mkt-detail-stock--low' : 'mkt-detail-stock--in'}`}>
              {product.stock === 0
                ? <><AlertTriangle size={15} /> Out of Stock</>
                : product.stock <= 10
                  ? <><AlertTriangle size={15} /> Low Stock — only {product.stock} left</>
                  : <><CheckCircle size={15} /> In Stock ({product.stock} {product.unit || 'units'} available)</>
              }
            </div>

            <div className="mkt-detail-desc">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>

            {product.tags?.length > 0 && (
              <div className="mkt-detail-tags">
                {product.tags.map(t => <span key={t} className="mkt-tag">#{t}</span>)}
              </div>
            )}

            {/* Seller Info */}
            {product.seller && (
              <div className="mkt-detail-seller">
                <h3><Store size={15} /> Sold By</h3>
                <div className="mkt-detail-seller-card">
                  {product.seller.shopLogo
                    ? <img src={product.seller.shopLogo} alt="Shop" className="mkt-seller-logo" />
                    : <div className="mkt-shop-avatar mkt-shop-avatar--lg">{(product.seller.shopName || product.seller.name || 'S')[0]}</div>
                  }
                  <div>
                    <h4>{product.seller.shopName || product.seller.name}</h4>
                    {product.seller.shopAddress && (
                      <p><MapPin size={12} /> {product.seller.shopAddress}</p>
                    )}
                    {product.seller.shopContact && (
                      <p><Phone size={12} /> {product.seller.shopContact}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MarketplaceDetail
