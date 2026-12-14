#!/usr/bin/env bash
# Builds a local copy of the site from zero. Needs PHP 8.1+, WP-CLI, MySQL and Node 22+.
# Optional: DB_NAME, DB_USER, DB_PASS, DB_HOST.
set -euo pipefail
cd "$(dirname "$0")/.."

DB_NAME="${DB_NAME:-hokkaido}" DB_USER="${DB_USER:-root}" DB_PASS="${DB_PASS:-}" DB_HOST="${DB_HOST:-127.0.0.1}"

if [ -f cms/wp-config.php ]; then
  echo "cms/wp-config.php already exists. Nothing was changed."
  exit 1
fi

SECRET="$(openssl rand -hex 24)"
LOGIN="$(openssl rand -hex 10)"

cd cms
wp core download --locale=pt_BR --skip-content
wp config create --dbname="$DB_NAME" --dbuser="$DB_USER" --dbpass="$DB_PASS" --dbhost="$DB_HOST" --locale=pt_BR --extra-php <<PHP
define( 'WP_ENVIRONMENT_TYPE', 'local' );
define( 'DISALLOW_FILE_EDIT', true );
define( 'HOKKAIDO_FRONTEND_URL', 'http://localhost:3000' );
define( 'HOKKAIDO_SECRET', '$SECRET' );
PHP
wp db create
wp core install --url=http://localhost:8890 --title="Associação Hokkaido" --admin_user=hokkaido-admin \
  --admin_password="$LOGIN" --admin_email=admin@hokkaido.test --skip-email
wp post delete $(wp post list --post_type=page,post --format=ids) --force
wp option update timezone_string America/Sao_Paulo
wp rewrite structure '/%postname%/'
wp plugin install secure-custom-fields --activate
wp plugin activate hokkaido-core
wp theme activate hokkaido-headless
wp language plugin install --all pt_BR
wp eval-file ../scripts/seed.php
cd ..

printf 'Local WordPress login\nURL: http://localhost:8890/wp-admin\nUser: hokkaido-admin\nPassword: %s\n' "$LOGIN" > local-login.txt
chmod 600 local-login.txt
sed "s/^HOKKAIDO_SECRET=.*/HOKKAIDO_SECRET=$SECRET/" web/.env.example > web/.env.local
npm --prefix web install

echo "Done. Your login is in local-login.txt. Now run the two servers (see README.md)."
