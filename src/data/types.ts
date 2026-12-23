export interface Company {
  /** 21-character company number (CIN format). Unique. */
  number: string
  name: string
  oldName: string | null
  state: string | null
  /** ISO date, yyyy-mm-dd */
  incorporated: string | null
  status: string | null
  /** Paid-up capital in rupees */
  capital: number | null
}
