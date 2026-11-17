- followUpDate defaults to dateApplied + 7 days
- Follow-up is due when followUpDate <= today AND status is "applied" or "followed-up"
- Days since applying = whole days between dateApplied and today
- Store dates as "YYYY-MM-DD" strings, never Date objects
- Compare dates at midnight local time, to avoid off-by-one-day bugs

