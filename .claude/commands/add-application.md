Add a job application to the JobTracker database.

The user will provide one of:
- A company careers/job URL
- A job description URL (e.g. LinkedIn, Greenhouse, Lever, etc.)
- Brief text info (company name + role)

Input: $ARGUMENTS

## Steps

1. **Extract job info.** If a URL was provided, use `WebFetch` to extract:
   - Company name
   - Role / job title
   - Location (remote, city, etc.)
   - Salary range if listed (as integers, e.g. 120000 and 160000)
   - A brief summary of the job for the notes field

   If only text was provided, parse whatever info is available.

2. **Confirm with the user.** Show what you extracted and ask if anything needs to be changed or added before saving. Include:
   - Company
   - Role
   - URL (the original URL provided)
   - Location
   - Salary range
   - Status (default: "bookmarked", or "applied" if the user says they already applied)
   - Notes (brief JD summary)

3. **Save to database.** Once confirmed, POST to the local API:

   ```bash
   curl -s -X POST http://localhost:3000/api/applications \
     -H "Content-Type: application/json" \
     -d '{"company":"...","role":"...","url":"...","location":"...","salaryMin":...,"salaryMax":...,"status":"...","notes":"..."}'
   ```

   Required fields: `company`, `role`
   Optional fields: `url`, `location`, `salaryMin` (int), `salaryMax` (int), `status`, `notes`, `appliedAt` (ISO date string)

   Valid statuses: bookmarked, applied, screen, technical, onsite, offer, accepted, rejected

4. **Confirm success.** Tell the user the application was added and they can view it at http://localhost:3000/applications
