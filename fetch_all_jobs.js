/**
 * 🌍 Artha Global All-Jobs Fetcher (Any Country, Any Job Type)
 *
 * Fetches all active job openings across ALL countries and ALL payout types
 * (CPC, CPA, and standard/organic listings) without India-only or CPC filters.
 *
 * OUTPUTS (Isolated from India CPC files):
 *   1. jobs_all.json       -> Full metadata records (all countries, all job types)
 *   2. jobs_all_queue.json -> Deduplicated array of application URLs
 *   3. jobs_all_data.js    -> Instant offline loader for x.html
 *
 * USAGE:
 *   npm run fetch:all
 *   node fetch_all_jobs.js
 */

const fs = require('fs');
const path = require('path');

const RECOMMEND_API_URL = "https://my.artha.link/api/job-api/recommend?pulse_variant=control";
const BASE_JOB_URL = "https://artha.link/@eanxt/jobs/";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const OFFICIAL_CATEGORIES = [
  'technology-software',
  'accounting-finance',
  'healthcare-nursing',
  'sales',
  'marketing-advertising-pr',
  'hr-recruitment',
  'customer-service-support',
  'engineering',
  'management-exec-consulting',
  'legal',
  'creative-design-arts-media',
  'scientific-qa',
  'manufacturing',
  'admin-clerical-secretarial',
  'energy-oil-gas',
  'catering-hospitality',
  'construction-trades',
  'retail-wholesale'
];

const GLOBAL_LOCATIONS = [
  'US', 'IN', 'GB', 'DE', 'CA', 'AU', 'SG', 'AE', 'NL', 'FR'
];

const GLOBAL_QUERIES = [
  'Remote', 'Engineer', 'Developer', 'Designer', 'Manager',
  'Analyst', 'Marketing', 'Sales', 'Data', 'AI'
];

async function fetchAllGlobalJobs() {
  const seenSlugs = new Set();
  const allJobs = [];
  let blockedByChallenge = false;

  async function queryBatch(payload, label = "") {
    if (blockedByChallenge) return false;

    try {
      const response = await fetch(RECOMMEND_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 403) {
        const contentType = response.headers.get("content-type") || "";
        console.error(`\n⛔ Blocked (HTTP 403 ${contentType}) on [${label}]: my.artha.link returned a Cloudflare/anti-bot challenge.`);
        blockedByChallenge = true;
        return false;
      }

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get("Retry-After")) || 5;
        console.warn(`  ⚠️ Rate limited on [${label}]. Waiting ${retryAfter}s...`);
        await sleep(retryAfter * 1000);
        return false;
      }

      if (!response.ok) {
        console.warn(`  ⚠️ API returned status ${response.status} for [${label}]`);
        return false;
      }

      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        console.error(`\n⛔ Unexpected non-JSON response (${contentType}) on [${label}].`);
        blockedByChallenge = true;
        return false;
      }

      const result = await response.json();
      const rawItems = result.items || [];
      if (rawItems.length === 0) return false;

      let newCount = 0;

      for (const item of rawItems) {
        const slug = item.slug || (item.url ? item.url.replace(BASE_JOB_URL, '') : null);
        if (!slug || !item.title || seenSlugs.has(slug)) continue;

        seenSlugs.add(slug);
        allJobs.push({
          id: item.id || slug,
          title: item.title,
          slug: slug,
          company_name: item.company_info?.name || item.company || "Unknown Company",
          apply_link: `${BASE_JOB_URL}${slug}`,
          country: item.country || item.company_info?.country || null,
          city: item.city || null,
          state: item.state || null,
          cpc_value: typeof item.cpc_value === 'number' ? item.cpc_value : 0,
          cpa_value: typeof item.cpa_value === 'number' ? item.cpa_value : null,
          salary_min: item.salary_min || null,
          salary_max: item.salary_max || null,
          salary_curr: item.salary_curr || null,
          salary_unit: item.salary_unit || null,
          job_type: item.job_type || null,
          work_mode: item.work_mode || null,
          category: Array.isArray(item.category) ? item.category : [],
          posted_date: item.posted_date || null
        });
        newCount++;
      }

      if (newCount > 0) {
        console.log(`  📦 [${label}] Added ${newCount} jobs | Total unique: ${allJobs.length}`);
      }
      await sleep(100);
      return result.has_more !== false && rawItems.length >= 100;
    } catch (e) {
      console.warn(`  ⚠️ Query failed for ${label}:`, e.message);
      return false;
    }
  }

  // Phase 1: Global Feed (Newest, High CPC, and Default - No country or CPC restriction)
  console.log(`\n⏳ Phase 1: Querying Global Feed (All Countries, All Job Types)...`);
  for (const sortMode of ['newest', 'high_cpc', undefined]) {
    if (blockedByChallenge) break;
    for (let page = 1; page <= 15; page++) {
      const payload = {
        query: "",
        page,
        limit: 100,
        only_enriched: false,
        only_cpa: false,
        only_cpc: false
      };
      if (sortMode) payload.sort_by = sortMode;
      const hasMore = await queryBatch(payload, `Global ${sortMode || 'default'} P${page}`);
      if (!hasMore) break;
    }
  }

  // Phase 2: Global Locations (All major regions)
  if (!blockedByChallenge) {
    console.log(`\n⏳ Phase 2: Scanning Major Global Locations...`);
    for (const loc of GLOBAL_LOCATIONS) {
      if (blockedByChallenge) break;
      for (let page = 1; page <= 5; page++) {
        const hasMore = await queryBatch({
          query: "",
          location: loc,
          geo_boost: true,
          page,
          limit: 100,
          only_cpa: false,
          only_cpc: false
        }, `Country ${loc} P${page}`);
        if (!hasMore) break;
      }
    }
  }

  // Phase 3: All 18 Official Categories globally
  if (!blockedByChallenge) {
    console.log(`\n⏳ Phase 3: Scanning All 18 Official Categories Globally...`);
    for (const cat of OFFICIAL_CATEGORIES) {
      if (blockedByChallenge) break;
      for (let page = 1; page <= 5; page++) {
        const hasMore = await queryBatch({
          query: "",
          categories: [cat],
          page,
          limit: 100,
          only_cpa: false,
          only_cpc: false
        }, `Cat ${cat} P${page}`);
        if (!hasMore) break;
      }
    }
  }

  // Phase 4: Global Role & Remote Queries
  if (!blockedByChallenge) {
    console.log(`\n⏳ Phase 4: Scanning Global Roles & Remote Openings...`);
    for (const q of GLOBAL_QUERIES) {
      if (blockedByChallenge) break;
      for (let page = 1; page <= 3; page++) {
        const hasMore = await queryBatch({
          query: q,
          page,
          limit: 100,
          only_cpa: false,
          only_cpc: false
        }, `Query ${q} P${page}`);
        if (!hasMore) break;
      }
    }
  }

  // Sort by newest posted_date first, then highest CPC/CPA
  allJobs.sort((a, b) => {
    const dateA = a.posted_date ? new Date(a.posted_date).getTime() : 0;
    const dateB = b.posted_date ? new Date(b.posted_date).getTime() : 0;
    if (dateB !== dateA) return dateB - dateA;
    return (b.cpc_value || 0) - (a.cpc_value || 0);
  });

  return { allJobs, blockedByChallenge };
}

(async () => {
  console.log('======================================================');
  console.log('🌍 ARTHA GLOBAL ALL-JOBS FETCHER (ALL COUNTRIES & TYPES)');
  console.log('======================================================\n');

  const jobsFilePath = path.join(__dirname, 'jobs_all.json');
  const queueFilePath = path.join(__dirname, 'jobs_all_queue.json');
  const dataScriptPath = path.join(__dirname, 'jobs_all_data.js');

  const startTime = Date.now();
  const { allJobs, blockedByChallenge } = await fetchAllGlobalJobs();

  if (blockedByChallenge && allJobs.length === 0) {
    console.error('\n❌ Fetch aborted: my.artha.link API is gated by Cloudflare anti-bot protection (HTTP 403).');
    console.error('💡 Complete the challenge in your browser at https://my.artha.link or import exported JSON in x.html.');
    process.exit(1);
  }

  if (allJobs.length === 0) {
    console.error('❌ No jobs found.');
    process.exit(1);
  }

  // Replace previous separate all-jobs files only after valid jobs were fetched
  fs.writeFileSync(jobsFilePath, JSON.stringify(allJobs, null, 2), 'utf8');
  fs.writeFileSync(dataScriptPath, 'window.__JOBS_ALL_DATA__ = ' + JSON.stringify(allJobs, null, 2) + ';\n', 'utf8');

  const queueUrls = allJobs.map(j => j.apply_link).filter(Boolean);
  fs.writeFileSync(queueFilePath, JSON.stringify(queueUrls, null, 2), 'utf8');

  const countries = new Set(allJobs.map(j => j.country).filter(Boolean));
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);

  console.log('\n======================================================');
  console.log('🎉 GLOBAL ALL-JOBS FETCH COMPLETED');
  console.log('======================================================');
  console.log(`⏱️ Time:            ${elapsed}s`);
  console.log(`🌍 Total Jobs:      ${allJobs.length} listings`);
  console.log(`🏳️ Countries:       ${countries.size} (${[...countries].slice(0, 10).join(', ')})`);
  console.log(`📁 Metadata File:   jobs_all.json (${(fs.statSync(jobsFilePath).size / 1024).toFixed(1)} KB)`);
  console.log(`📁 Queue File:      jobs_all_queue.json (${(fs.statSync(queueFilePath).size / 1024).toFixed(1)} KB)`);
  console.log(`📁 Offline Loader:  jobs_all_data.js`);
  console.log('======================================================\n');
})();
