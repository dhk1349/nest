Add job posting URLs to the processing queue.

The user will provide one or more URLs (JD links), separated by newlines, spaces, or commas.

Input: $ARGUMENTS

## Steps

1. **Parse the URLs** from the input. Extract all valid URLs.

2. **Read the existing queue** from `.claude/job-queue.json`. If it doesn't exist, start with an empty array.
   The file format is: `[{"url": "...", "addedAt": "..."}, ...]`

3. **Append the new URLs** to the queue (skip duplicates that already exist in the queue).

4. **Write the updated queue** back to `.claude/job-queue.json`.

5. **Confirm** to the user how many URLs were added and the total queue size. Example:
   "Added 3 URLs to the queue (5 total). Run `/process-queue` when you're ready to process them."
