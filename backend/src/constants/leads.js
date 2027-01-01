// The only place where sales, rent and construction lead statuses are defined.
// Keep in step with Frontend/src/admin/lib/leads.jsx.
const LEAD_STATUSES = [
  "new",
  "contacted",
  "interested",
  "converted",
  "lost",
  "fake",
];

module.exports = { LEAD_STATUSES };
