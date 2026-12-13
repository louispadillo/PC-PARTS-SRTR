/**
 * Fills blank checkout fields with demo details so an order can go through.
 * Anything the user typed is left alone, so a wrong value still shows its
 * error. The optional apartment line stays empty.
 */

import { cvcLengthFor, detectCardBrand } from './validation'

export interface DemoFields {
  email: string
  fullName: string
  address1: string
  city: string
  region: string
  postalCode: string
  country: string
  cardName: string
  cardNumber: string
  expiry: string
  cvc: string
}

export function fillMissingWithDemo<T extends DemoFields>(values: T): T {
  const blank = (value: string) => value.trim() === ''
  const next = { ...values }

  if (blank(next.email)) next.email = 'alex.rivera@example.com'
  if (blank(next.fullName)) next.fullName = 'Alex Rivera'
  if (blank(next.address1)) next.address1 = '123 Market Street'
  if (blank(next.city)) next.city = 'Portland'
  if (blank(next.region)) next.region = 'OR'
  if (blank(next.postalCode)) next.postalCode = '97201'
  if (blank(next.country)) next.country = 'United States'
  if (blank(next.cardName)) next.cardName = 'ALEX RIVERA'
  if (blank(next.cardNumber)) next.cardNumber = '4242 4242 4242 4242'
  if (blank(next.expiry)) {
    next.expiry = `12/${String((new Date().getFullYear() + 2) % 100).padStart(2, '0')}`
  }
  if (blank(next.cvc)) {
    next.cvc = '1234'.slice(0, cvcLengthFor(detectCardBrand(next.cardNumber)))
  }

  return next
}
