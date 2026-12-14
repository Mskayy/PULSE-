export function formatPKR(amount) {
  const num = Number(amount ?? 0)
  return `Rs. ${num.toLocaleString('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`
}

export function formatDate(isoString) {
  if (!isoString) return ''
  return new Date(isoString).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getPrimaryImage(product) {
  if (!product?.images?.length) return '/assets/products/pulse-one/primary.jpg'
  const primary = product.images.find((i) => i.isPrimary)
  return (primary || product.images[0]).imageUrl
}

