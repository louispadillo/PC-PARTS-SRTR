/**
 * Checkout field validation and formatting: required text, email, card number
 * (Luhn), expiry and security code, and card brand detection.
 */

export function digitsOnly(value: string): string {
  return value.replace(/\D+/g, '')
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(value.trim())
}

export function isFilled(value: string, minLength = 2): boolean {
  return value.trim().length >= minLength
}

export function detectCardBrand(number: string): string | null {
  const digits = digitsOnly(number)
  if (/^4/.test(digits)) return 'Visa'
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'Mastercard'
  if (/^3[47]/.test(digits)) return 'Amex'
  if (/^6(011|5)/.test(digits)) return 'Discover'
  return null
}

function passesLuhn(digits: string): boolean {
  let sum = 0
  let double = false

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    double = !double
  }

  return sum % 10 === 0
}

export function isCardNumberValid(value: string): boolean {
  const digits = digitsOnly(value)
  return digits.length >= 15 && digits.length <= 19 && passesLuhn(digits)
}

export function formatCardNumber(value: string): string {
  return digitsOnly(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4)
  if (digits.length <= 2) return digits
  return `${digits.slice(0, 2)}/${digits.slice(2)}`
}

export function isExpiryValid(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(value.trim())
  if (!match) return false

  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false

  const now = new Date()
  const expiry = new Date(year, month, 1)
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)

  return expiry >= thisMonth
}

export function cvcLengthFor(brand: string | null): number {
  return brand === 'Amex' ? 4 : 3
}

export function isCvcValid(value: string, brand: string | null): boolean {
  return digitsOnly(value).length === cvcLengthFor(brand)
}

export function lastFour(value: string): string {
  return digitsOnly(value).slice(-4)
}
