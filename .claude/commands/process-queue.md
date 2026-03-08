Process all queued job posting URLs and add them as bookmarked applications.

## Steps

1. **Read the queue** from `.claude/job-queue.json`. If it doesn't exist or is empty, tell the user "No jobs in the queue. Use `/queue-jobs <urls>` to add some." and stop.

2. **Show the user** how many URLs are in the queue and ask for confirmation before processing.

3. **For each URL in the queue:**
   a. Use `WebFetch` to extract: company name, role/title, location, salary range if listed, and a brief summary.
   b. POST to the local API to create a bookmarked application:
      ```bash
      curl -s -X POST http://localhost:3000/api/applications \
        -H "Content-Type: application/json" \
        -d '{"company":"...","role":"...","url":"...","location":"...","salaryMin":...,"salaryMax":...,"status":"bookmarked","notes":"..."}'
      ```
      Required fields: `company`, `role`
      Optional fields: `url`, `location`, `salaryMin` (int), `salaryMax` (int), `notes`
   c. If a URL fails to fetch, note it as failed and continue with the rest.

4. **Clear processed entries** from `.claude/job-queue.json` (keep any that failed).

5. **Show a summary** to the user:
   - How many were successfully added
   - Any that failed (with URLs so the user can retry)
   - Remind them they can view applications at http://localhost:3000/applications
