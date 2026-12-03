#!/bin/bash
# Upload the landing page to the site bucket and refresh CloudFront.
#     SITE_BUCKET=... DISTRIBUTION_ID=... ./deploy.sh
# Both values: `terraform output site_bucket site_distribution_id` in kvak/infra.
# stats/ is never touched: the server owns stats/stats.json.
set -euo pipefail
: "${SITE_BUCKET:?set SITE_BUCKET (terraform output site_bucket)}"
: "${DISTRIBUTION_ID:?set DISTRIBUTION_ID (terraform output site_distribution_id)}"
cd "$(dirname "$0")"

aws s3 sync . "s3://${SITE_BUCKET}/" --delete --only-show-errors \
  --exclude "*" --include "index.html" --include "styles.css" --include "app.js" --include "i18n.js" --include "config.js" \
  --include "data/*" --cache-control "public, max-age=300"
aws cloudfront create-invalidation --distribution-id "$DISTRIBUTION_ID" --paths "/" "/index.html" "/*.js" "/*.css" \
  --query Invalidation.Id --output text
echo "deployed to s3://${SITE_BUCKET}/"
