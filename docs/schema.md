Application = {
  id: string,            // Date.now().toString()
  company: string,
  role: string,
  dateApplied: "YYYY-MM-DD",
  followUpDate: "YYYY-MM-DD",
  status: "applied" | "followed-up" | "interview" | "offer" | "rejected" | "ghosted",
  notes: string
}
localStorage key: "applications" (JSON array)

