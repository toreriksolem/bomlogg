export interface LocationData {
  latitude: number
  longitude: number
  accuracy: number | null
}

export interface TollPassage {
  id: string
  passedAt: string
  description: string
  calculatedPrice: number
  chargedPrice: number
  periodId: string
  periodStartedAt: string
  location: LocationData | null
}

export interface PassageGroup {
  date: string
  label: string
  passages: TollPassage[]
}